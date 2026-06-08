import { id, addonType } from "../../config.caw.js";
import AddonTypeMap from "../../template/addonTypeMap.js";

/**
 * DiceRoll runtime instance.
 *
 * A single-global, headless plugin that manages named "pools" of dice.
 * Each pool rolls together, tracks how many dice hit a target value,
 * auto-evaluates a continuation threshold, and optionally protects the
 * player with a hard/soft pity system. All game interpretation (visuals,
 * scoring) is left to the event sheet via triggers and expressions.
 *
 * Conventions:
 *  - Every pool-targeting action/expression accepts a pool ID. Leaving it
 *    blank ("") resolves to the active pool (see _resolvePoolId).
 *  - Roll results are stored as a snapshot on `pool.lastRollResult` so that
 *    expressions can read them on any later frame.
 */
export default function (parentClass) {
  return class extends parentClass {
    constructor() {
      super();
      const properties = this._getInitProperties();

      // Core pool state: Map<poolId, poolState>
      this._pools = new Map();
      this._activePoolId = null;

      // Defaults sourced from the plugin properties panel.
      this._defaultDieFaces = properties[0];
      this._defaultTargetValue = properties[1];
      // Combo properties arrive as a 0-based index (0 = escalating_tier, 1 = cumulative_multiples).
      this._thresholdMode = properties[2] === 0 ? "escalating_tier" : "cumulative_multiples";
      this._thresholdBase = properties[3];
      this._defaultHardPityCap = properties[4];
      this._defaultSoftPityStart = properties[5];
      this._debugMode = properties[6];

      // Shared threshold tier (escalating mode only).
      this._thresholdTier = 0;

      // The pool whose roll/reroll most recently fired a trigger. Set before
      // any _trigger() call so trigger conditions can filter by pool ID.
      this._lastTriggeredPoolId = null;

      // Lightweight pub/sub used to surface triggers to scripting listeners.
      this.events = {};
    }

    // ===== UTILITY =====

    _log(message) {
      if (this._debugMode) {
        console.log(`[DiceRoll] ${message}`);
      }
    }

    _trigger(method) {
      this.dispatch(method);
      super._trigger(self.C3[AddonTypeMap[addonType]][id].Cnds[method]);
    }

    on(tag, callback, options) {
      if (!this.events[tag]) this.events[tag] = [];
      this.events[tag].push({ callback, options });
    }

    off(tag, callback) {
      if (this.events[tag]) {
        this.events[tag] = this.events[tag].filter((e) => e.callback !== callback);
      }
    }

    dispatch(tag) {
      if (!this.events[tag]) return;
      this.events[tag].forEach((event) => {
        event.callback();
        if (event.options && event.options.once) {
          this.off(tag, event.callback);
        }
      });
    }

    /**
     * Resolve a pool ID, treating a blank/omitted value as "the active pool".
     * This lets the developer call SetActivePool once and then leave the
     * Pool ID parameter empty in subsequent actions and expressions.
     */
    _resolvePoolId(poolId) {
      return poolId === "" || poolId == null ? this._activePoolId : poolId;
    }

    // ===== POOL LIFECYCLE =====

    _createPool(poolId, diceConfig = null) {
      // Resolve the dice layout: explicit faces array > count+faces > single default die.
      let dice = [this._defaultDieFaces];
      let targetValue = this._defaultTargetValue;

      if (diceConfig) {
        if (Array.isArray(diceConfig.dice)) {
          dice = [...diceConfig.dice];
        } else if (
          typeof diceConfig.diceCount === "number" &&
          typeof diceConfig.facesPerDie === "number"
        ) {
          dice = Array(diceConfig.diceCount).fill(diceConfig.facesPerDie);
        }
        if (typeof diceConfig.targetValue === "number") {
          targetValue = diceConfig.targetValue;
        }
      }

      const pool = {
        id: poolId,
        dice: dice,
        weights: dice.map((faces) => this._uniformWeights(faces)),
        targetValue: targetValue,
        pityEnabled: diceConfig?.pityEnabled ?? false,
        hardPityCap: diceConfig?.hardPityCap ?? this._defaultHardPityCap,
        softPityStart: diceConfig?.softPityStart ?? this._defaultSoftPityStart,
        consecutiveMisses: 0,
        lastRollResult: null,
      };

      this._pools.set(poolId, pool);
      this._log(`Pool created: ${poolId} (${pool.dice.length} dice)`);
      return pool;
    }

    _getPool(poolId) {
      return this._pools.get(this._resolvePoolId(poolId)) || null;
    }

    _destroyPool(poolId) {
      const resolved = this._resolvePoolId(poolId);
      this._pools.delete(resolved);
      if (this._activePoolId === resolved) this._activePoolId = null;
      this._log(`Pool destroyed: ${resolved}`);
    }

    /** Build a uniform { faceValue: 1.0 } weight map for a die. */
    _uniformWeights(faces) {
      const w = {};
      for (let i = 1; i <= faces; i++) w[i] = 1.0;
      return w;
    }

    // ===== WEIGHTED ROLL =====

    /** Roll a single die, honoring an optional { faceValue: weight } map. */
    _rollWeightedDie(faces, weights) {
      // Fast path: no weights means a plain uniform roll.
      if (!weights || Object.keys(weights).length === 0) {
        return Math.floor(Math.random() * faces) + 1;
      }

      let totalWeight = 0;
      for (let i = 1; i <= faces; i++) totalWeight += weights[i] ?? 1.0;

      // Walk the cumulative distribution until we consume the random budget.
      let random = Math.random() * totalWeight;
      for (let i = 1; i <= faces; i++) {
        random -= weights[i] ?? 1.0;
        if (random <= 0) return i;
      }
      return faces; // Fallback for floating-point edge cases.
    }

    /**
     * How strongly soft pity is boosting this pool right now (0..1).
     * 0 just as soft pity begins, ramping to 1 at the hard pity cap.
     */
    _softPityStrength(pool) {
      const span = Math.max(1, pool.hardPityCap - pool.softPityStart);
      return Math.min(1, (pool.consecutiveMisses - pool.softPityStart) / span);
    }

    /** Roll one die in a pool, applying hard/soft pity for the current roll. */
    _rollDieWithPity(pool, index, hardPityFired, softPityActive) {
      const faces = pool.dice[index];
      const weights = pool.weights[index] || {};

      // Hard pity guarantees a hit by forcing the first die to the target.
      if (hardPityFired && index === 0) return pool.targetValue;

      // Soft pity inflates the target face weight as the miss streak grows.
      if (softPityActive) {
        const strength = this._softPityStrength(pool);
        const boosted = {};
        for (let f = 1; f <= faces; f++) {
          const base = weights[f] ?? 1.0;
          boosted[f] = f === pool.targetValue ? base * (1 + strength * (faces - 1)) : base;
        }
        return this._rollWeightedDie(faces, boosted);
      }

      return this._rollWeightedDie(faces, weights);
    }

    // ===== THRESHOLD EVALUATION =====

    /** True if a qualifying total passes the current threshold. */
    _evaluateThreshold(qualifyingTotal) {
      if (this._thresholdMode === "escalating_tier") {
        return qualifyingTotal >= this._thresholdBase * (this._thresholdTier + 1);
      }
      // cumulative_multiples: any non-zero exact multiple of the base passes.
      return qualifyingTotal > 0 && qualifyingTotal % this._thresholdBase === 0;
    }

    /**
     * Recount hits/misses from the current dice values and refresh every
     * derived field on the snapshot (counts, sums, qualifying total, and the
     * threshold result). Shared by the roll, reroll, and force-result paths.
     */
    _tallyResult(pool) {
      const result = pool.lastRollResult;
      let hitCount = 0;
      let hitSum = 0;
      let rollSum = 0;

      for (const value of result.diceResults) {
        rollSum += value;
        if (value === pool.targetValue) {
          hitCount++;
          hitSum += value;
        }
      }

      result.targetHitCount = hitCount;
      result.targetHitSum = hitSum;
      result.rollSum = rollSum;
      result.qualifyingTotal = hitSum;
      result.thresholdMet = this._evaluateThreshold(hitSum);
    }

    /** Fire OnRollCompleted followed by the matching threshold trigger. */
    _fireRollAndThreshold(pool) {
      this._lastTriggeredPoolId = pool.id;
      this._trigger("OnRollCompleted");
      this._trigger(pool.lastRollResult.thresholdMet ? "OnThresholdMet" : "OnThresholdFailed");
    }

    // ===== ROLLING =====

    _roll(poolId) {
      const pool = this._getPool(poolId);
      if (!pool) return null;

      // Capture pity state from the miss streak *before* this roll.
      const softPityActive = pool.pityEnabled && pool.consecutiveMisses >= pool.softPityStart;
      const hardPityFired = pool.pityEnabled && pool.consecutiveMisses >= pool.hardPityCap;

      const diceResults = pool.dice.map((_, i) =>
        this._rollDieWithPity(pool, i, hardPityFired, softPityActive)
      );

      pool.lastRollResult = {
        diceResults,
        targetHitCount: 0,
        targetHitSum: 0,
        rollSum: 0,
        thresholdMet: false,
        qualifyingTotal: 0,
        hardPityFired,
        softPityActive,
      };
      this._tallyResult(pool);

      // Update the miss streak from this roll's outcome.
      if (pool.lastRollResult.targetHitCount === 0) pool.consecutiveMisses++;
      else pool.consecutiveMisses = 0;

      // Detect a fresh entry into soft pity (for OnSoftPityEntered).
      const nowInSoftPity = pool.pityEnabled && pool.consecutiveMisses >= pool.softPityStart;

      this._log(
        `Roll ${pool.id}: hits=${pool.lastRollResult.targetHitCount}, ` +
          `total=${pool.lastRollResult.qualifyingTotal}, threshold=${pool.lastRollResult.thresholdMet}`
      );

      // Fire triggers in a stable order (set tracking id first so filters work).
      this._fireRollAndThreshold(pool);
      if (pool.lastRollResult.targetHitCount > 0) this._trigger("OnTargetHit");
      if (hardPityFired) this._trigger("OnPityActivated");
      if (!softPityActive && nowInSoftPity) this._trigger("OnSoftPityEntered");

      return pool.lastRollResult;
    }

    /**
     * Reroll the dice in a pool selected by `mode`:
     *   "misses" – only dice that did not hit the target
     *   "hits"   – only dice that did hit the target
     * Both recompute the result and re-fire OnRollCompleted + threshold triggers.
     */
    _rerollByOutcome(poolId, mode) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.lastRollResult) return;

      const wantHits = mode === "hits";
      const results = pool.lastRollResult.diceResults;
      for (let i = 0; i < results.length; i++) {
        const isHit = results[i] === pool.targetValue;
        if (isHit === wantHits) {
          results[i] = this._rollWeightedDie(pool.dice[i], pool.weights[i]);
        }
      }

      this._tallyResult(pool);
      this._fireRollAndThreshold(pool);
    }

    /**
     * Reroll a single die by index. Recomputes the result so expressions stay
     * accurate, but only fires OnDieRerolled (no threshold triggers).
     */
    _rerollDie(poolId, dieIndex) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.lastRollResult) return;
      if (dieIndex < 0 || dieIndex >= pool.dice.length) return;

      pool.lastRollResult.diceResults[dieIndex] = this._rollWeightedDie(
        pool.dice[dieIndex],
        pool.weights[dieIndex]
      );

      this._tallyResult(pool);
      this._lastTriggeredPoolId = pool.id;
      this._trigger("OnDieRerolled");
    }

    /**
     * Force a die to a fixed value without rolling (tutorials/scripted demos).
     * Creates a blank snapshot if the pool has never rolled. Fires
     * OnRollCompleted but does not fire threshold triggers.
     */
    _forceRollResult(poolId, dieIndex, value) {
      const pool = this._getPool(poolId);
      if (!pool) return;
      if (dieIndex < 0 || dieIndex >= pool.dice.length) return;

      if (!pool.lastRollResult) {
        pool.lastRollResult = {
          diceResults: new Array(pool.dice.length).fill(0),
          targetHitCount: 0,
          targetHitSum: 0,
          rollSum: 0,
          thresholdMet: false,
          qualifyingTotal: 0,
          hardPityFired: false,
          softPityActive: false,
        };
      }

      pool.lastRollResult.diceResults[dieIndex] = value;
      this._tallyResult(pool);

      this._lastTriggeredPoolId = pool.id;
      this._trigger("OnRollCompleted");
    }

    // ===== WEIGHTS =====

    _setDieWeight(poolId, dieIndex, faceValue, weight) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.weights[dieIndex]) return;
      if (faceValue < 1 || faceValue > pool.dice[dieIndex]) return;

      pool.weights[dieIndex][faceValue] = Math.max(0, weight);
      this._log(`Weight set: pool ${pool.id} die ${dieIndex} face ${faceValue} = ${weight}`);
    }

    _getDieWeight(poolId, dieIndex, faceValue) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.weights[dieIndex]) return 1.0;
      if (faceValue < 1 || faceValue > pool.dice[dieIndex]) return 1.0;

      return pool.weights[dieIndex][faceValue] ?? 1.0;
    }

    _resetDieWeights(poolId, dieIndex) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.weights[dieIndex]) return;

      pool.weights[dieIndex] = this._uniformWeights(pool.dice[dieIndex]);
      this._log(`Weights reset: pool ${pool.id} die ${dieIndex}`);
    }

    _resetAllWeights(poolId) {
      const pool = this._getPool(poolId);
      if (!pool) return;
      for (let i = 0; i < pool.dice.length; i++) this._resetDieWeights(pool.id, i);
    }

    _setDieWeightsFromJSON(poolId, dieIndex, json) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.weights[dieIndex]) return;

      try {
        const weights = JSON.parse(json);
        const faces = pool.dice[dieIndex];
        for (let i = 1; i <= faces; i++) {
          if (typeof weights[i] === "number") {
            pool.weights[dieIndex][i] = Math.max(0, weights[i]);
          }
        }
        this._log(`Weights loaded from JSON: pool ${pool.id} die ${dieIndex}`);
      } catch (e) {
        console.error("[DiceRoll] Invalid JSON in SetDieWeightsFromJSON:", e);
      }
    }

    // ===== THRESHOLD MANAGEMENT =====

    _advanceThreshold() {
      this._thresholdTier++;
      this._log(`Threshold advanced to tier ${this._thresholdTier}`);
    }

    _setThresholdBase(base) {
      this._thresholdBase = base;
      this._log(`Threshold base set to ${base}`);
    }

    _getCurrentThreshold() {
      if (this._thresholdMode === "escalating_tier") {
        return this._thresholdBase * (this._thresholdTier + 1);
      }
      return this._thresholdBase;
    }

    // ===== PITY MANAGEMENT =====

    /**
     * Configure a pool's pity system in one call. `hardPityCap` and
     * `softPityStart` are only applied when given a valid number, so passing
     * 0/negative leaves the existing value untouched.
     */
    _configurePity(poolId, enabled, hardPityCap, softPityStart) {
      const pool = this._getPool(poolId);
      if (!pool) return;

      pool.pityEnabled = !!enabled;
      if (typeof hardPityCap === "number" && hardPityCap > 0) pool.hardPityCap = hardPityCap;
      if (typeof softPityStart === "number" && softPityStart >= 0) pool.softPityStart = softPityStart;

      this._log(
        `Pity ${pool.pityEnabled ? "enabled" : "disabled"} for ${pool.id} ` +
          `(hard=${pool.hardPityCap}, soft=${pool.softPityStart})`
      );
    }

    // ===== PROBABILITY =====

    _binomialCoefficient(n, k) {
      if (k > n) return 0;
      if (k === 0 || k === n) return 1;
      k = Math.min(k, n - k);
      let result = 1;
      for (let i = 0; i < k; i++) result = (result * (n - i)) / (i + 1);
      return result;
    }

    /** Probability of at least one die showing the target (accounts for weights + soft pity). */
    _calculateTargetHitProbability(poolId) {
      const pool = this._getPool(poolId);
      if (!pool) return 0;

      // P(no die hits) is the product of each die's miss probability.
      let probabilityMiss = 1;
      for (let i = 0; i < pool.dice.length; i++) {
        const faces = pool.dice[i];
        const dieWeights = pool.weights[i] || {};

        const targetWeight = dieWeights[pool.targetValue] ?? 1.0;
        let totalWeight = 0;
        for (let f = 1; f <= faces; f++) totalWeight += dieWeights[f] ?? 1.0;

        const hitProb = totalWeight > 0 ? targetWeight / totalWeight : 1 / faces;
        probabilityMiss *= 1 - hitProb;
      }

      let probability = 1 - probabilityMiss;

      // Fold in the current soft pity boost, if active.
      if (pool.pityEnabled && pool.consecutiveMisses >= pool.softPityStart) {
        const strength = this._softPityStrength(pool);
        probability = probability * (1 + strength * (1 - probability));
      }

      return Math.min(1, probability);
    }

    /** Probability of at least `count` hits. Uniform pools only (binomial). */
    _calculateAtLeastHitProbability(poolId, count) {
      const pool = this._getPool(poolId);
      if (!pool || count < 0 || !this._isUniformPool(pool)) return 0;

      const faces = pool.dice[0];
      const n = pool.dice.length;
      const p = 1 / faces;

      let probability = 0;
      for (let k = count; k <= n; k++) {
        probability += this._binomialCoefficient(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
      }
      return Math.min(1, probability);
    }

    /** Probability of exactly `count` hits. Uniform pools only (binomial). */
    _calculateExactHitProbability(poolId, count) {
      const pool = this._getPool(poolId);
      if (!pool || count < 0 || !this._isUniformPool(pool)) return 0;

      const faces = pool.dice[0];
      const n = pool.dice.length;
      const p = 1 / faces;

      return this._binomialCoefficient(n, count) * Math.pow(p, count) * Math.pow(1 - p, n - count);
    }

    /** A pool is "uniform" when every die shares the same face count. */
    _isUniformPool(pool) {
      return pool.dice.every((f) => f === pool.dice[0]);
    }

    /** Target hit probability adjusted for the current pity state. */
    _getAdjustedTargetProbability(poolId) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.pityEnabled) return this._calculateTargetHitProbability(poolId);

      if (pool.consecutiveMisses >= pool.hardPityCap) return 1.0; // Hard pity guarantees a hit.
      // Soft pity (and base rate) are already folded into _calculateTargetHitProbability.
      return this._calculateTargetHitProbability(poolId);
    }

    // ===== STATE QUERIES =====

    _getPoolResult(poolId) {
      const pool = this._getPool(poolId);
      return pool ? pool.lastRollResult : null;
    }

    _getDiceResult(poolId, index) {
      const result = this._getPoolResult(poolId);
      if (!result) return 0;
      const value = result.diceResults[index];
      return value === undefined ? 0 : value;
    }

    _getDiceCount(poolId) {
      const pool = this._getPool(poolId);
      return pool ? pool.dice.length : 0;
    }

    _getTargetHitCount(poolId) {
      const result = this._getPoolResult(poolId);
      return result ? result.targetHitCount : 0;
    }

    _getTargetHitSum(poolId) {
      const result = this._getPoolResult(poolId);
      return result ? result.targetHitSum : 0;
    }

    _getRollSum(poolId) {
      const result = this._getPoolResult(poolId);
      return result ? result.rollSum : 0;
    }

    _getQualifyingTotal(poolId) {
      const result = this._getPoolResult(poolId);
      return result ? result.qualifyingTotal : 0;
    }

    _isThresholdMet(poolId) {
      const result = this._getPoolResult(poolId);
      return result ? result.thresholdMet : false;
    }

    _getConsecutiveMisses(poolId) {
      const pool = this._getPool(poolId);
      return pool ? pool.consecutiveMisses : 0;
    }

    _getHardPityFired(poolId) {
      const result = this._getPoolResult(poolId);
      return result ? result.hardPityFired : false;
    }

    _getSoftPityActive(poolId) {
      const result = this._getPoolResult(poolId);
      return result ? result.softPityActive : false;
    }

    _poolExists(poolId) {
      return this._pools.has(this._resolvePoolId(poolId));
    }

    _getLastEnteredPoolId() {
      return this._lastTriggeredPoolId;
    }

    // ===== SAVE / LOAD =====

    _release() {
      super._release();
    }

    _saveToJson() {
      const poolsData = [];
      for (const pool of this._pools.values()) {
        poolsData.push({
          id: pool.id,
          dice: pool.dice,
          weights: pool.weights,
          targetValue: pool.targetValue,
          pityEnabled: pool.pityEnabled,
          hardPityCap: pool.hardPityCap,
          softPityStart: pool.softPityStart,
          consecutiveMisses: pool.consecutiveMisses,
        });
      }

      return {
        pools: poolsData,
        activePoolId: this._activePoolId,
        thresholdTier: this._thresholdTier,
      };
    }

    _loadFromJson(o) {
      this._pools.clear();

      if (o.pools) {
        for (const poolData of o.pools) {
          const pool = this._createPool(poolData.id, {
            dice: poolData.dice,
            targetValue: poolData.targetValue,
            pityEnabled: poolData.pityEnabled,
            hardPityCap: poolData.hardPityCap,
            softPityStart: poolData.softPityStart,
          });
          pool.consecutiveMisses = poolData.consecutiveMisses ?? 0;
          if (poolData.weights) pool.weights = poolData.weights;
        }
      }

      this._activePoolId = o.activePoolId || null;
      this._thresholdTier = o.thresholdTier || 0;
    }
  };
}
