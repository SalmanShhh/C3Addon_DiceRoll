import { id, addonType } from "../../config.caw.js";
import AddonTypeMap from "../../template/addonTypeMap.js";

export default function (parentClass) {
  return class extends parentClass {
    constructor() {
      super();
      const properties = this._getInitProperties();
      
      // Core FateCast state
      this._pools = new Map(); // Map<poolId, poolState>
      this._activePoolId = null;
      
      // Properties from config
      this._defaultDieFaces = properties[0];
      this._defaultTargetValue = properties[1];
      // Combo property arrives as integer index (0 = escalating_tier, 1 = cumulative_multiples)
      this._thresholdMode = properties[2] === 0 ? "escalating_tier" : "cumulative_multiples";
      this._thresholdBase = properties[3];
      this._defaultHardPityCap = properties[4];
      this._defaultSoftPityStart = properties[5];
      this._debugMode = properties[6];
      
      // Threshold state
      this._thresholdTier = 0;

      // Trigger tracking — set before any _trigger() call so condition ACEs see the correct pool
      this._lastTriggeredPoolId = null;
      
      // Event system
      this.events = {};
    }

    // ===== UTILITY METHODS =====
    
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
      if (!this.events[tag]) {
        this.events[tag] = [];
      }
      this.events[tag].push({ callback, options });
    }

    off(tag, callback) {
      if (this.events[tag]) {
        this.events[tag] = this.events[tag].filter(
          (event) => event.callback !== callback
        );
      }
    }

    dispatch(tag) {
      if (this.events[tag]) {
        this.events[tag].forEach((event) => {
          event.callback();
          if (event.options && event.options.once) {
            this.off(tag, event.callback);
          }
        });
      }
    }

    // ===== WEIGHTED ROLL HELPER =====

    _rollWeightedDie(faces, weights) {
      // Roll a die with optional weights
      // weights is a map of {faceValue: weight, ...}
      
      if (!weights || Object.keys(weights).length === 0) {
        // No weights, uniform roll
        return Math.floor(Math.random() * faces) + 1;
      }

      // Calculate total weight
      let totalWeight = 0;
      for (let i = 1; i <= faces; i++) {
        totalWeight += weights[i] ?? 1.0;
      }

      // Pick a value based on weighted distribution
      let random = Math.random() * totalWeight;
      for (let i = 1; i <= faces; i++) {
        const w = weights[i] ?? 1.0;
        random -= w;
        if (random <= 0) {
          return i;
        }
      }

      return faces;
    }

    _createPool(poolId, diceConfig = null) {
      let dice = [this._defaultDieFaces];
      let targetValue = this._defaultTargetValue;

      if (diceConfig) {
        if (Array.isArray(diceConfig.dice)) {
          dice = [...diceConfig.dice];
        } else if (typeof diceConfig.diceCount === "number" && typeof diceConfig.facesPerDie === "number") {
          dice = Array(diceConfig.diceCount).fill(diceConfig.facesPerDie);
        }
        if (typeof diceConfig.targetValue === "number") {
          targetValue = diceConfig.targetValue;
        }
      }

      // Initialize weights for each die (uniform by default)
      const weights = dice.map((faces) => {
        const w = {};
        for (let i = 1; i <= faces; i++) {
          w[i] = 1.0;
        }
        return w;
      });

      const pool = {
        id: poolId,
        dice: dice,
        weights: weights,
        targetValue: targetValue,
        pityEnabled: diceConfig?.pityEnabled ?? false,
        hardPityCap: diceConfig?.hardPityCap ?? this._defaultHardPityCap,
        softPityStart: diceConfig?.softPityStart ?? this._defaultSoftPityStart,
        consecutiveMisses: 0,
        lastRollResult: null,
      };

      this._pools.set(poolId, pool);
      this._log(`Pool created: ${poolId} with ${pool.dice.length} dice`);
      return pool;
    }

    _getPool(poolId) {
      return this._pools.get(poolId) || null;
    }

    _destroyPool(poolId) {
      this._pools.delete(poolId);
      if (this._activePoolId === poolId) {
        this._activePoolId = null;
      }
      this._log(`Pool destroyed: ${poolId}`);
    }

    // ===== ROLL LOGIC =====

    _roll(poolId) {
      const pool = this._getPool(poolId);
      if (!pool) return null;

      const diceResults = [];
      let targetHitCount = 0;
      let targetHitSum = 0;
      let rollSum = 0;
      let hardPityFired = false;
      let softPityActive = false;

      // Determine if soft pity is active
      if (pool.pityEnabled && pool.consecutiveMisses >= pool.softPityStart) {
        softPityActive = true;
      }

      // Determine if hard pity fires on this roll
      if (pool.pityEnabled && pool.consecutiveMisses >= pool.hardPityCap) {
        hardPityFired = true;
      }

      // Roll each die
      const forceFirstDieHit = hardPityFired; // Hard pity forces first die to target value
      for (let i = 0; i < pool.dice.length; i++) {
        const faces = pool.dice[i];
        const dieWeights = pool.weights[i] || {};
        let roll;

        if (forceFirstDieHit && i === 0) {
          // Hard pity: force first die to hit
          roll = pool.targetValue;
        } else if (softPityActive && pool.pityEnabled) {
          // Soft pity: inflate per-die probability
          const softPityStrength = Math.min(
            1,
            (pool.consecutiveMisses - pool.softPityStart) /
              (pool.hardPityCap - pool.softPityStart)
          );
          
          // Create temporary boosted weights for soft pity
          const boostedWeights = {};
          for (let f = 1; f <= faces; f++) {
            const baseWeight = dieWeights[f] ?? 1.0;
            if (f === pool.targetValue) {
              boostedWeights[f] = baseWeight * (1 + softPityStrength * (faces - 1));
            } else {
              boostedWeights[f] = baseWeight;
            }
          }
          roll = this._rollWeightedDie(faces, boostedWeights);
        } else {
          // Normal weighted roll
          roll = this._rollWeightedDie(faces, dieWeights);
        }

        diceResults.push(roll);
        rollSum += roll;

        if (roll === pool.targetValue) {
          targetHitCount++;
          targetHitSum += roll;
        }
      }

      // Update consecutive misses
      if (targetHitCount === 0) {
        pool.consecutiveMisses++;
      } else {
        pool.consecutiveMisses = 0;
      }

      // softPityActive captured the pre-roll state; compute post-roll state to detect entry
      const nowInSoftPity = pool.pityEnabled && pool.consecutiveMisses >= pool.softPityStart;

      // Evaluate threshold
      const qualifyingTotal = targetHitSum;
      let thresholdMet = false;

      if (this._thresholdMode === "escalating_tier") {
        const currentThreshold = this._thresholdBase * (this._thresholdTier + 1);
        thresholdMet = qualifyingTotal >= currentThreshold;
      } else if (this._thresholdMode === "cumulative_multiples") {
        thresholdMet = qualifyingTotal > 0 && qualifyingTotal % this._thresholdBase === 0;
      }

      // Store result snapshot
      pool.lastRollResult = {
        diceResults: diceResults,
        targetHitCount: targetHitCount,
        targetHitSum: targetHitSum,
        rollSum: rollSum,
        thresholdMet: thresholdMet,
        qualifyingTotal: qualifyingTotal,
        hardPityFired: hardPityFired,
        softPityActive: softPityActive,
        consecutiveMisses: pool.consecutiveMisses - (targetHitCount === 0 ? 1 : 0),
      };

      this._log(
        `Roll ${poolId}: hits=${targetHitCount}, total=${qualifyingTotal}, threshold=${thresholdMet}`
      );

      // Set trigger tracking state before firing any triggers
      this._lastTriggeredPoolId = poolId;

      // Fire triggers
      this._trigger("OnRollCompleted");
      if (targetHitCount > 0) {
        this._trigger("OnTargetHit");
      }
      if (thresholdMet) {
        this._trigger("OnThresholdMet");
      } else {
        this._trigger("OnThresholdFailed");
      }
      if (hardPityFired) {
        this._trigger("OnPityActivated");
      }
      if (!softPityActive && nowInSoftPity) {
        this._trigger("OnSoftPityEntered");
      }

      return pool.lastRollResult;
    }

    _rerollDie(poolId, dieIndex) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.lastRollResult) return;

      const faces = pool.dice[dieIndex];
      const roll = this._rollWeightedDie(faces, pool.weights[dieIndex] || {});

      // Update result
      pool.lastRollResult.diceResults[dieIndex] = roll;

      // Recalculate hit counts
      let targetHitCount = 0;
      let targetHitSum = 0;
      let rollSum = 0;

      for (let i = 0; i < pool.lastRollResult.diceResults.length; i++) {
        const val = pool.lastRollResult.diceResults[i];
        rollSum += val;
        if (val === pool.targetValue) {
          targetHitCount++;
          targetHitSum += val;
        }
      }

      pool.lastRollResult.targetHitCount = targetHitCount;
      pool.lastRollResult.targetHitSum = targetHitSum;
      pool.lastRollResult.rollSum = rollSum;
      pool.lastRollResult.qualifyingTotal = targetHitSum;

      this._lastTriggeredPoolId = poolId;
      this._trigger("OnDieRerolled");
    }

    _rerollMisses(poolId) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.lastRollResult) return;

      // Reroll all dice that didn't hit
      for (let i = 0; i < pool.lastRollResult.diceResults.length; i++) {
        if (pool.lastRollResult.diceResults[i] !== pool.targetValue) {
          const faces = pool.dice[i];
          pool.lastRollResult.diceResults[i] = this._rollWeightedDie(faces, pool.weights[i] || {});
        }
      }

      // Recalculate hits and re-evaluate threshold
      let targetHitCount = 0;
      let targetHitSum = 0;
      let rollSum = 0;

      for (let i = 0; i < pool.lastRollResult.diceResults.length; i++) {
        const val = pool.lastRollResult.diceResults[i];
        rollSum += val;
        if (val === pool.targetValue) {
          targetHitCount++;
          targetHitSum += val;
        }
      }

      pool.lastRollResult.targetHitCount = targetHitCount;
      pool.lastRollResult.targetHitSum = targetHitSum;
      pool.lastRollResult.rollSum = rollSum;
      pool.lastRollResult.qualifyingTotal = targetHitSum;

      // Re-evaluate threshold
      const qualifyingTotal = targetHitSum;
      let thresholdMet = false;

      if (this._thresholdMode === "escalating_tier") {
        const currentThreshold = this._thresholdBase * (this._thresholdTier + 1);
        thresholdMet = qualifyingTotal >= currentThreshold;
      } else if (this._thresholdMode === "cumulative_multiples") {
        thresholdMet = qualifyingTotal > 0 && qualifyingTotal % this._thresholdBase === 0;
      }

      pool.lastRollResult.thresholdMet = thresholdMet;

      this._lastTriggeredPoolId = poolId;
      this._trigger("OnRollCompleted");
      if (thresholdMet) {
        this._trigger("OnThresholdMet");
      } else {
        this._trigger("OnThresholdFailed");
      }
    }

    _rerollHits(poolId) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.lastRollResult) return;

      // Reroll all dice that hit
      for (let i = 0; i < pool.lastRollResult.diceResults.length; i++) {
        if (pool.lastRollResult.diceResults[i] === pool.targetValue) {
          const faces = pool.dice[i];
          pool.lastRollResult.diceResults[i] = this._rollWeightedDie(faces, pool.weights[i] || {});
        }
      }

      // Recalculate hits and re-evaluate threshold
      let targetHitCount = 0;
      let targetHitSum = 0;
      let rollSum = 0;

      for (let i = 0; i < pool.lastRollResult.diceResults.length; i++) {
        const val = pool.lastRollResult.diceResults[i];
        rollSum += val;
        if (val === pool.targetValue) {
          targetHitCount++;
          targetHitSum += val;
        }
      }

      pool.lastRollResult.targetHitCount = targetHitCount;
      pool.lastRollResult.targetHitSum = targetHitSum;
      pool.lastRollResult.rollSum = rollSum;
      pool.lastRollResult.qualifyingTotal = targetHitSum;

      // Re-evaluate threshold
      const qualifyingTotal = targetHitSum;
      let thresholdMet = false;

      if (this._thresholdMode === "escalating_tier") {
        const currentThreshold = this._thresholdBase * (this._thresholdTier + 1);
        thresholdMet = qualifyingTotal >= currentThreshold;
      } else if (this._thresholdMode === "cumulative_multiples") {
        thresholdMet = qualifyingTotal > 0 && qualifyingTotal % this._thresholdBase === 0;
      }

      pool.lastRollResult.thresholdMet = thresholdMet;

      this._lastTriggeredPoolId = poolId;
      this._trigger("OnRollCompleted");
    }

    _forceRollResult(poolId, dieIndex, value) {
      const pool = this._getPool(poolId);
      if (!pool) return;

      // Initialize a blank result snapshot if no roll has occurred yet (e.g. tutorial use)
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

      // Recalculate hit counts
      let targetHitCount = 0;
      let targetHitSum = 0;
      let rollSum = 0;

      for (let i = 0; i < pool.lastRollResult.diceResults.length; i++) {
        const val = pool.lastRollResult.diceResults[i];
        rollSum += val;
        if (val === pool.targetValue) {
          targetHitCount++;
          targetHitSum += val;
        }
      }

      pool.lastRollResult.targetHitCount = targetHitCount;
      pool.lastRollResult.targetHitSum = targetHitSum;
      pool.lastRollResult.rollSum = rollSum;
      pool.lastRollResult.qualifyingTotal = targetHitSum;

      this._lastTriggeredPoolId = poolId;
      this._trigger("OnRollCompleted");
    }

    // ===== WEIGHT MANAGEMENT =====

    _setDieWeight(poolId, dieIndex, faceValue, weight) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.weights[dieIndex]) return;
      
      const faces = pool.dice[dieIndex];
      if (faceValue < 1 || faceValue > faces) return;
      
      pool.weights[dieIndex][faceValue] = Math.max(0, weight);
      this._log(`Die ${dieIndex} in pool ${poolId} face ${faceValue} weight set to ${weight}`);
    }

    _getDieWeight(poolId, dieIndex, faceValue) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.weights[dieIndex]) return 1.0;
      
      const faces = pool.dice[dieIndex];
      if (faceValue < 1 || faceValue > faces) return 1.0;
      
      return pool.weights[dieIndex][faceValue] ?? 1.0;
    }

    _resetDieWeights(poolId, dieIndex) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.weights[dieIndex]) return;
      
      const faces = pool.dice[dieIndex];
      for (let i = 1; i <= faces; i++) {
        pool.weights[dieIndex][i] = 1.0;
      }
      this._log(`Weights reset for die ${dieIndex} in pool ${poolId}`);
    }

    _resetAllWeights(poolId) {
      const pool = this._getPool(poolId);
      if (!pool) return;
      
      for (let i = 0; i < pool.dice.length; i++) {
        this._resetDieWeights(poolId, i);
      }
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
        this._log(`Weights loaded for die ${dieIndex} in pool ${poolId}`);
      } catch (e) {
        console.error("[FateCast] Invalid JSON in setDieWeightsFromJSON:", e);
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
      } else if (this._thresholdMode === "cumulative_multiples") {
        return this._thresholdBase;
      }
      return this._thresholdBase;
    }

    // ===== PITY MANAGEMENT =====

    _enablePity(poolId) {
      const pool = this._getPool(poolId);
      if (pool) {
        pool.pityEnabled = true;
        this._log(`Pity enabled for ${poolId}`);
      }
    }

    _disablePity(poolId) {
      const pool = this._getPool(poolId);
      if (pool) {
        pool.pityEnabled = false;
        this._log(`Pity disabled for ${poolId}`);
      }
    }

    _setHardPityCap(poolId, cap) {
      const pool = this._getPool(poolId);
      if (pool) {
        pool.hardPityCap = cap;
      }
    }

    _setSoftPityStart(poolId, start) {
      const pool = this._getPool(poolId);
      if (pool) {
        pool.softPityStart = start;
      }
    }

    // ===== PROBABILITY CALCULATIONS =====

    _binomialCoefficient(n, k) {
      if (k > n) return 0;
      if (k === 0 || k === n) return 1;
      k = Math.min(k, n - k);
      let result = 1;
      for (let i = 0; i < k; i++) {
        result = (result * (n - i)) / (i + 1);
      }
      return result;
    }

    _calculateTargetHitProbability(poolId) {
      const pool = this._getPool(poolId);
      if (!pool) return 0;

      // Probability of at least one die showing target value (accounting for weights)
      let probabilityMiss = 1;
      for (let i = 0; i < pool.dice.length; i++) {
        const faces = pool.dice[i];
        const dieWeights = pool.weights[i] || {};
        
        // Calculate weight for target value
        const targetWeight = dieWeights[pool.targetValue] ?? 1.0;
        
        // Calculate total weight
        let totalWeight = 0;
        for (let f = 1; f <= faces; f++) {
          totalWeight += dieWeights[f] ?? 1.0;
        }
        
        // Probability of hitting target on this die
        const hitProb = totalWeight > 0 ? targetWeight / totalWeight : 1 / faces;
        const missProb = 1 - hitProb;
        
        probabilityMiss *= missProb;
      }

      let probability = 1 - probabilityMiss;

      // Apply soft pity boost if active
      if (pool.pityEnabled && pool.consecutiveMisses >= pool.softPityStart) {
        const softPityStrength = Math.min(
          1,
          (pool.consecutiveMisses - pool.softPityStart) /
            (pool.hardPityCap - pool.softPityStart)
        );
        probability = probability * (1 + softPityStrength * (1 - probability));
      }

      return Math.min(1, probability);
    }

    _calculateAtLeastHitProbability(poolId, count) {
      const pool = this._getPool(poolId);
      if (!pool || count < 0) return 0;

      // For uniform pools only (simplified calculation)
      if (pool.dice.every((f) => f === pool.dice[0])) {
        const faces = pool.dice[0];
        const n = pool.dice.length;
        const p = 1 / faces;

        let probability = 0;
        for (let k = count; k <= n; k++) {
          probability += this._binomialCoefficient(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
        }

        return Math.min(1, probability);
      }

      // For mixed pools, use simplified approximation
      return 0;
    }

    _calculateExactHitProbability(poolId, count) {
      const pool = this._getPool(poolId);
      if (!pool || count < 0) return 0;

      // For uniform pools only
      if (pool.dice.every((f) => f === pool.dice[0])) {
        const faces = pool.dice[0];
        const n = pool.dice.length;
        const p = 1 / faces;

        return (
          this._binomialCoefficient(n, count) *
          Math.pow(p, count) *
          Math.pow(1 - p, n - count)
        );
      }

      return 0;
    }

    _getAdjustedTargetProbability(poolId) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.pityEnabled) return this._calculateTargetHitProbability(poolId);

      // Return probability adjusted for current pity state
      if (pool.consecutiveMisses >= pool.hardPityCap) {
        return 1.0; // Hard pity guarantees a hit
      }

      if (pool.consecutiveMisses >= pool.softPityStart) {
        const softPityStrength = Math.min(
          1,
          (pool.consecutiveMisses - pool.softPityStart) /
            (pool.hardPityCap - pool.softPityStart)
        );
        const baseProb = this._calculateTargetHitProbability(poolId);
        return Math.min(1, baseProb * (1 + softPityStrength * (1 - baseProb)));
      }

      return this._calculateTargetHitProbability(poolId);
    }

    // ===== STATE QUERIES =====

    _getPoolResult(poolId) {
      const pool = this._getPool(poolId);
      if (!pool || !pool.lastRollResult) return null;
      return pool.lastRollResult;
    }

    _getDiceResult(poolId, index) {
      const result = this._getPoolResult(poolId);
      if (!result || !result.diceResults[index]) return 0;
      return result.diceResults[index];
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

    _getLastEnteredPoolId() {
      return this._lastTriggeredPoolId;
    }

    // ===== SAVE/LOAD =====

    _release() {
      super._release();
    }

    _saveToJson() {
      const poolsData = [];
      for (const [id, pool] of this._pools) {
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
      if (o.pools) {
        for (const poolData of o.pools) {
          this._createPool(poolData.id, {
            dice: poolData.dice,
            targetValue: poolData.targetValue,
            pityEnabled: poolData.pityEnabled,
            hardPityCap: poolData.hardPityCap,
            softPityStart: poolData.softPityStart,
          });
          const pool = this._getPool(poolData.id);
          if (pool) {
            pool.consecutiveMisses = poolData.consecutiveMisses;
            // Restore weights if available
            if (poolData.weights) {
              pool.weights = poolData.weights;
            }
          }
        }
      }

      this._activePoolId = o.activePoolId || null;
      this._thresholdTier = o.thresholdTier || 0;
    }
  };
}
