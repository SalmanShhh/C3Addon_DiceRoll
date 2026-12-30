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
 *  - Every pool-targeting action/expression accepts a pool name. Leaving it
 *    blank ("") resolves to the current pool (see _resolvePoolId).
 *  - All randomness goes through _random(), which uses the project's Advanced
 *    Random object when there is one.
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
      this._defaultTargetValue = properties[0];
      // Combo properties arrive as a 0-based index (0 = escalating_tier, 1 = cumulative_multiples).
      this._thresholdMode = properties[1] === 0 ? "escalating_tier" : "cumulative_multiples";
      this._thresholdBase = properties[2];
      this._defaultHardPityCap = properties[3];
      this._defaultSoftPityStart = properties[4];
      this._debugMode = properties[5];

      // Shared threshold tier (escalating mode only).
      this._thresholdTier = 0;

      // The pool whose roll/reroll most recently fired a trigger. Set before
      // any _trigger() call so trigger conditions can filter by pool ID.
      this._lastTriggeredPoolId = null;

      // The pool a trigger is running for right now, or null outside triggers.
      this._triggerPoolId = null;

      // What "On pity" is firing for: "guarantee" or "boost".
      this._lastPityType = "";

      // The project's Advanced Random object type. undefined = not looked up yet.
      this._advancedRandom = undefined;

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
      const event = { pool: this._triggerPoolId };
      if (method === "OnPity") event.type = this._lastPityType;
      this.dispatch(method, event);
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

    /** Call the script listeners for a trigger. `event` says which pool fired it. */
    dispatch(tag, event) {
      if (!this.events[tag]) return;
      this.events[tag].forEach((listener) => {
        listener.callback(event);
        if (listener.options && listener.options.once) {
          this.off(tag, listener.callback);
        }
      });
    }

    /** Fire a trigger on behalf of a pool. Blank pool names resolve to it meanwhile. */
    _triggerForPool(pool, method) {
      const previousPoolId = this._triggerPoolId;
      this._triggerPoolId = pool.id;
      this._lastTriggeredPoolId = pool.id;
      try {
        this._trigger(method);
      } finally {
        this._triggerPoolId = previousPoolId;
      }
    }

    /**
     * Resolve a pool name, treating a blank/omitted value as "the current pool":
     * inside a trigger, the pool that fired it; otherwise the last pool rolled
     * (or the first pool created, if nothing has been rolled yet).
     */
    _resolvePoolId(poolId) {
      if (poolId === "" || poolId == null) return this._triggerPoolId ?? this._activePoolId;
      return poolId;
    }

    // ===== RANDOM SOURCE =====

    /**
     * Find the project's Advanced Random object type, whatever it is named.
     * Object types never change while a project runs, so one lookup is enough.
     */
    _getAdvancedRandom() {
      if (this._advancedRandom === undefined) {
        const objects = this.runtime?.objects;
        const names = objects ? Object.getOwnPropertyNames(objects) : [];
        const found = names.find(
          (name) =>
            typeof objects[name]?.random === "function" &&
            typeof objects[name]?.sampleProbabilityTable === "function"
        );
        this._advancedRandom = found === undefined ? null : objects[found];
        this._log(found === undefined ? "Using built-in random" : `Using Advanced Random object "${found}"`);
      }
      return this._advancedRandom;
    }

    /**
     * Random number in [0, 1). Asks Advanced Random directly, so its seed applies
     * even when it is not set to replace the system random.
     */
    _random() {
      const advancedRandom = this._getAdvancedRandom();
      if (advancedRandom) return advancedRandom.random();
      return typeof this.runtime?.random === "function" ? this.runtime.random() : Math.random();
    }

    // ===== DICE NOTATION =====

    /**
     * Parse dice notation such as "4d6" or "2d6 + d20" into a list of side counts.
     * Returns null (with a console warning) if the text is not valid.
     */
    _parseDice(text) {
      const dice = [];
      for (const term of String(text).split(/[+,]/)) {
        const match = /^\s*(\d*)\s*d\s*(\d+|%)\s*$/i.exec(term);
        const sides = match && (match[2] === "%" ? 100 : Number(match[2]));
        if (!sides) {
          console.warn(`[DiceRoll] Can't read dice "${text}". Use text like "4d6" or "2d6 + 1d20".`);
          return null;
        }
        const count = match[1] === "" ? 1 : Number(match[1]);
        for (let i = 0; i < count; i++) dice.push(sides);
      }
      return dice;
    }

    /** Replace a pool's dice, or add to them. New dice start with even weights. */
    _setDice(poolId, text, append) {
      const pool = this._getPool(poolId);
      const dice = pool && this._parseDice(text);
      if (!dice) return;
      const weights = dice.map((sides) => this._uniformWeights(sides));
      pool.dice = append ? [...pool.dice, ...dice] : dice;
      pool.weights = append ? [...pool.weights, ...weights] : weights;
    }

    // ===== POOL LIFECYCLE =====

    _createPool(poolId, config) {
      const pool = {
        id: poolId,
        dice: [...config.dice],
        weights: config.dice.map((faces) => this._uniformWeights(faces)),
        targetValue: config.targetValue ?? this._defaultTargetValue,
        pityEnabled: config.pityEnabled ?? false,
        hardPityCap: config.hardPityCap ?? this._defaultHardPityCap,
        softPityStart: config.softPityStart ?? this._defaultSoftPityStart,
        consecutiveMisses: 0,
        lastRollResult: null,
      };

      this._pools.set(poolId, pool);
      if (!this._pools.has(this._activePoolId)) this._activePoolId = poolId;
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

    /** Weight of each face, in face order. All-zero weights count as even. */
    _faceWeights(faces, weights) {
      const list = [];
      for (let f = 1; f <= faces; f++) list.push(weights?.[f] ?? 1.0);
      return list.some((w) => w > 0) ? list : list.fill(1.0);
    }

    /** Roll a single die, honoring an optional { faceValue: weight } map. */
    _rollWeightedDie(faces, weights) {
      const list = this._faceWeights(faces, weights);

      // Walk the cumulative distribution until we consume the random budget.
      let random = this._random() * list.reduce((sum, w) => sum + w, 0);
      for (let i = 0; i < list.length; i++) {
        random -= list[i];
        if (random < 0) return i + 1;
      }
      // Fallback for floating-point edge cases: the last face that can be rolled.
      return list.findLastIndex((w) => w > 0) + 1;
    }

    /** Whether the next roll of a pool gets the soft pity boost. */
    _isSoftPityDue(pool) {
      return pool.pityEnabled && pool.consecutiveMisses >= pool.softPityStart;
    }

    /**
     * Index of the die hard pity forces to the target on the next roll, or -1.
     * Only a die with enough sides to show the target can be chosen.
     */
    _hardPityDieIndex(pool) {
      if (!pool.pityEnabled || pool.consecutiveMisses < pool.hardPityCap) return -1;
      return pool.dice.findIndex((faces) => faces >= pool.targetValue);
    }

    /**
     * How strongly soft pity is boosting this pool right now (0..1).
     * 0 just as soft pity begins, ramping to 1 at the hard pity cap.
     */
    _softPityStrength(pool) {
      const span = Math.max(1, pool.hardPityCap - pool.softPityStart);
      return Math.min(1, (pool.consecutiveMisses - pool.softPityStart) / span);
    }

    /** A die's weights for a normal roll, with the soft pity boost applied if active. */
    _weightsWithPity(pool, index, softPityActive) {
      const weights = pool.weights[index];
      if (!softPityActive) return weights;

      // Soft pity inflates the target face weight as the miss streak grows.
      const boost = 1 + this._softPityStrength(pool) * (pool.dice[index] - 1);
      const target = pool.targetValue;
      return { ...weights, [target]: (weights[target] ?? 1.0) * boost };
    }

    // ===== THRESHOLD EVALUATION =====

    /** True if the total of the hit dice passes the current threshold. */
    _evaluateThreshold(hitSum) {
      if (this._thresholdMode === "escalating_tier") {
        return hitSum >= this._thresholdBase * (this._thresholdTier + 1);
      }
      // cumulative_multiples: any non-zero exact multiple of the base passes.
      return hitSum > 0 && hitSum % this._thresholdBase === 0;
    }

    /**
     * Recount hits/misses from the current dice values and refresh every
     * derived field on the snapshot (counts, sums, and the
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
      result.thresholdMet = this._evaluateThreshold(hitSum);
    }

    /** Fire OnRollCompleted followed by the matching threshold trigger. */
    _fireRollAndThreshold(pool) {
      const { thresholdMet } = pool.lastRollResult;
      this._triggerForPool(pool, "OnRollCompleted");
      this._triggerForPool(pool, thresholdMet ? "OnThresholdMet" : "OnThresholdFailed");
    }

    // ===== ROLLING =====

    _roll(poolId) {
      const pool = this._getPool(poolId);
      if (!pool) {
        this._log(`Can't roll "${poolId ?? ""}": there is no pool with that name`);
        return null;
      }

      // Capture pity state from the miss streak *before* this roll.
      const softPityActive = this._isSoftPityDue(pool);
      const hardPityDie = this._hardPityDieIndex(pool);
      const hardPityFired = hardPityDie >= 0;

      const diceResults = pool.dice.map((faces, i) =>
        i === hardPityDie
          ? pool.targetValue
          : this._rollWeightedDie(faces, this._weightsWithPity(pool, i, softPityActive))
      );

      pool.lastRollResult = {
        diceResults,
        targetHitCount: 0,
        targetHitSum: 0,
        rollSum: 0,
        thresholdMet: false,
        hardPityFired,
        softPityActive,
      };
      this._tallyResult(pool);

      // Update the miss streak from this roll's outcome.
      if (pool.lastRollResult.targetHitCount === 0) pool.consecutiveMisses++;
      else pool.consecutiveMisses = 0;

      // Detect a fresh entry into soft pity (for the "boost" type of OnPity).
      const nowInSoftPity = this._isSoftPityDue(pool);
      const isHit = pool.lastRollResult.targetHitCount > 0;

      this._log(
        `Roll ${pool.id}: hits=${pool.lastRollResult.targetHitCount}, ` +
          `total=${pool.lastRollResult.targetHitSum}, threshold=${pool.lastRollResult.thresholdMet}`
      );

      // Fire triggers in a stable order (set tracking id first so filters work).
      this._fireRollAndThreshold(pool);
      if (isHit) this._triggerForPool(pool, "OnTargetHit");
      if (hardPityFired) this._firePity(pool, "guarantee");
      if (!softPityActive && nowInSoftPity) this._firePity(pool, "boost");

      return pool.lastRollResult;
    }

    /** Fire "On pity" for a guaranteed hit or the start of the boost. */
    _firePity(pool, type) {
      this._lastPityType = type;
      this._triggerForPool(pool, "OnPity");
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
      this._triggerForPool(pool, "OnDieRerolled");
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
          hardPityFired: false,
          softPityActive: false,
        };
      }

      pool.lastRollResult.diceResults[dieIndex] = value;
      this._tallyResult(pool);

      this._triggerForPool(pool, "OnRollCompleted");
    }

    // ===== WEIGHTS =====

    /** Set one face's weight on one die, or on every die when dieIndex is negative. */
    _setDieWeight(poolId, dieIndex, faceValue, weight) {
      const pool = this._getPool(poolId);
      if (!pool) return;
      if (dieIndex < 0) {
        pool.dice.forEach((_, i) => this._setDieWeight(pool.id, i, faceValue, weight));
        return;
      }
      if (!pool.weights[dieIndex]) return;
      if (faceValue < 1 || faceValue > pool.dice[dieIndex]) return;

      pool.weights[dieIndex][faceValue] = Math.max(0, weight);
      this._log(`Weight set: pool ${pool.id} die ${dieIndex} face ${faceValue} = ${weight}`);
    }

    /**
     * Weight the target face so one die (or every die, when dieIndex is negative)
     * hits with exactly this chance. The other faces keep their relative weights.
     */
    _setHitChance(poolId, dieIndex, chance) {
      const pool = this._getPool(poolId);
      if (!pool) return;
      const p = Math.min(1, Math.max(0, chance));
      const target = pool.targetValue;

      pool.dice.forEach((faces, i) => {
        if (dieIndex >= 0 && i !== dieIndex) return;
        if (faces < 2 || target < 1 || target > faces) return; // The odds of this die can't change.

        const weights = pool.weights[i];
        const others = Object.keys(weights).filter((face) => Number(face) !== target);
        // After a chance of 1 the other faces are all 0, so make them even again.
        if (others.every((face) => weights[face] === 0)) others.forEach((face) => (weights[face] = 1.0));

        if (p === 1) {
          others.forEach((face) => (weights[face] = 0));
          weights[target] = 1.0;
        } else {
          const othersTotal = others.reduce((sum, face) => sum + weights[face], 0);
          weights[target] = (othersTotal * p) / (1 - p);
        }
      });
      this._log(`Hit chance set: pool ${pool.id} die ${dieIndex} = ${p}`);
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

    // ===== THRESHOLD MANAGEMENT =====

    _advanceThreshold() {
      this._thresholdTier++;
      this._log(`Threshold advanced to tier ${this._thresholdTier}`);
    }

    /** Set the goal to an exact value, starting again from the first level. */
    _setGoal(goal) {
      this._thresholdTier = 0;
      this._thresholdBase = goal;
      this._log(`Goal set to ${goal}`);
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

    /** Chance that one die shows the target on the pool's next roll, pity included. */
    _dieHitChance(pool, index, softPityActive) {
      const faces = pool.dice[index];
      const list = this._faceWeights(faces, this._weightsWithPity(pool, index, softPityActive));
      const total = list.reduce((sum, w) => sum + w, 0);
      return (list[pool.targetValue - 1] ?? 0) / total; // A die too small for the target never hits.
    }

    /**
     * Chance of every possible hit count on the pool's next roll, where entry k is
     * the chance of exactly k hits. Built up one die at a time, so mixed dice,
     * weights and pity are all exact.
     */
    _hitDistribution(poolId) {
      const pool = this._getPool(poolId);
      if (!pool) return [];

      const softPityActive = this._isSoftPityDue(pool);
      const hardPityDie = this._hardPityDieIndex(pool);
      let chances = [1];
      for (let i = 0; i < pool.dice.length; i++) {
        const hit = i === hardPityDie ? 1 : this._dieHitChance(pool, i, softPityActive);
        const next = new Array(chances.length + 1).fill(0);
        chances.forEach((chance, k) => {
          next[k] += chance * (1 - hit);
          next[k + 1] += chance * hit;
        });
        chances = next;
      }
      return chances;
    }

    /** Chance of `count` or more hits on the next roll. */
    _hitChance(poolId, count) {
      const sum = this._hitDistribution(poolId).reduce((acc, p, k) => (k >= count ? acc + p : acc), 0);
      return Math.min(1, sum);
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

    // ===== DEBUGGER =====

    _getDebuggerProperties() {
      const pools = [...this._pools.values()].map((pool) => ({
        name: `$${pool.id}`,
        value: `dice d${pool.dice.join(", d")} | last roll ${
          pool.lastRollResult ? pool.lastRollResult.diceResults.join(", ") : "none"
        } | misses in a row ${pool.consecutiveMisses}`,
      }));
      return [
        {
          title: "$DiceRoll",
          properties: [
            { name: "$Random source", value: this._getAdvancedRandom() ? "Advanced Random" : "Built-in" },
            { name: "$Current pool", value: this._resolvePoolId("") ?? "" },
            { name: "$Goal", value: this._getCurrentThreshold() },
          ],
        },
        { title: "$Pools", properties: pools },
      ];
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
        thresholdBase: this._thresholdBase,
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
      this._thresholdBase = o.thresholdBase ?? this._thresholdBase;
    }
  };
}
