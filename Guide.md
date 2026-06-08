# DiceRoll Guide

DiceRoll is a headless Construct 3 plugin for managing dice pool mechanics—rolling any number of dice with any face count, tracking how many dice hit a specific target value, evaluating whether qualifying results meet a round-continuation threshold, and optionally protecting players from long losing streaks through a configurable pity system. It exposes live probability expressions that update the moment pool size, die faces, target value, or weights change, so a developer can display mathematically accurate odds to the player at any point without any manual formula work in the event sheet. The plugin is structured around named pools: each pool is a collection of dice that rolls together, carries its own independent pity counter, and supports per-face weighting for biased dice. A separate threshold system tracks round continuation in two modes—escalating tier (6, 12, 18...) or cumulative multiples (any multiple of base passes). Every meaningful state change fires a trigger, leaving all game interpretation and visuals to the event sheet.

## Table of Contents

1. [Scenarios Where This Addon Excels](#1-scenarios-where-this-addon-excels)
2. [Core Concepts](#2-core-concepts)
3. [Project Setup](#3-project-setup)
4. [Plugin Properties](#4-plugin-properties)
5. [Pool Management](#5-pool-management)
6. [Rolling Dice](#6-rolling-dice)
7. [Weighted Dice](#7-weighted-dice)
8. [Threshold System](#8-threshold-system)
9. [Pity System](#9-pity-system)
10. [Probability Calculations](#10-probability-calculations)
11. [Actions Reference](#11-actions-reference)
12. [Conditions and Triggers Reference](#12-conditions-and-triggers-reference)
13. [Expressions Reference](#13-expressions-reference)
14. [System Use Cases](#14-system-use-cases)
15. [Game Use Cases](#15-game-use-cases)
16. [Scripting](#16-scripting)
17. [Advanced Random Integration](#17-advanced-random-integration)
18. [Tips and Common Mistakes](#18-tips-and-common-mistakes)

---

## 1. Scenarios Where This Addon Excels

- **Push-your-luck pool games** - Any game where the player decides whether to re-roll after seeing partial results needs live probability feedback. DiceRoll provides `TargetHitProbability` and `AtLeastHitProbability` expressions that always reflect the current dice remaining in the pool, allowing you to show "62% chance of continuing" on a confirmation button without manual math in the event sheet.

- **Round-based threshold escalation** - Games where each round requires a higher qualifying total than the last (6 to 12 to 18) would otherwise need hand-tracked threshold variables and manual comparison logic. DiceRoll's `escalating_tier` mode and `OnThresholdMet` / `OnThresholdFailed` triggers handle escalation automatically.

- **Gacha or loot systems with fairness guarantees** - Pity systems are standard in live games. DiceRoll's per-pool hard/soft pity removes the need to implement miss-streak counters, probability curves, and guarantee logic manually. When pity triggers, your event sheet wires that to a golden-flash animation without managing any internal fairness state.

- **Mixed-die pools** - When a game has dice of different face counts in the same roll (a d6 and a d10 contributing to one result), `AddDieToPool` with different face values and per-die probability expressions handle heterogeneous pools without special-casing.

- **Biased or weighted dice** - Games with cursed items, enchanted d20s, or weighted loot pools can set per-face weights on individual dice. DiceRoll rolls weighted distributions and updates probability displays instantly when weights change.

- **Incremental production systems** - An idle game rolling a dice pool each tick for bonus production can enable pity to ensure no player goes hundreds of ticks without a bonus drop. Pity state persists across savegames.

- **Scripted sequences and tutorials** - Use `ForceRollResult` to set specific die outcomes for guaranteed demo sequences, then switch to normal random rolls when the tutorial ends, all without reloading the pool.

---

## 2. Core Concepts

### The Problem This Addon Solves

Hand-rolling dice mechanics in a C3 event sheet starts simply but compounds fast. A single d6 pool is one variable. A pool of N dice means N variables or a JSON array, each read and written individually. Adding a target-value check ("how many dice show a 6?") requires a loop condition that accumulates a counter. Adding threshold escalation means comparing that counter against a value that changes each round, which itself needs a variable and a reset path. Adding pity means a miss-streak counter per pool, a probability-boost formula, a guarantee flag, and coordination across roll, reset, and save/load. By the time a game has two pools, the event sheet is full of duplicated logic, manually kept in sync.

DiceRoll replaces all of that plumbing with a single pool interface: describe each pool in one `Create Pool` action, call `Roll`, read `TargetHitCount` and `IsThresholdMet`, and listen for triggers. The threshold system auto-evaluates on every roll. Pity is a single toggle per pool. Weights are per-face settings. Everything persists across savegames. The event sheet wires triggers to visuals and game logic; DiceRoll handles the calculation layer.

### Key Design Decisions

- **Pools are named and independent.** Every action and expression takes a `poolId` string. Multiple pools can coexist with their own face counts, target values, pity counters, and last-roll results. A roguelite has a `"combat"` pool and a `"loot"` pool rolling simultaneously.

- **The target value is per-pool.** A pool of d6 might track hits of 6 (success); a pool of d20 might track hits of 20 (critical). Probability expressions recalculate instantly when `targetValue` changes, without a re-roll.

- **Threshold evaluation happens automatically on every roll.** Calling `Roll` always evaluates the current threshold mode and fires either `OnThresholdMet` or `OnThresholdFailed` in the same frame. The developer never writes "if qualifying total >= threshold"; that logic is in the plugin.

- **Pity is per-pool.** Each pool carries its own miss-streak counter and pity configuration. Enabling pity on one pool does not affect others.

- **Hard pity guarantees a hit; soft pity inflates probability.** Hard pity forces one die to show the target value when a miss streak reaches the cap. Soft pity linearly boosts the probability of each die showing the target as the miss count approaches the cap.

- **Weights are per-die, per-face.** Each die in a pool can have a weight distribution (1.0 = normal, 2.0 = twice as likely). Weights persist and update probability calculations instantly.

- **Probability expressions are live math, not post-roll stats.** `TargetHitProbability`, `AtLeastHitProbability`, and `ExactHitProbability` recalculate from the current pool configuration every time they are read, reflecting any in-progress pity boost or weight changes.

### Key Concepts at a Glance

| Term | What it means |
|---|---|
| **Pool** | A named, independently configured collection of dice that rolls together, shares a target value, and carries its own pity counter and weight map. |
| **Target Value** | The specific face number a die must land on to count as a "hit"—the value used by pity, threshold evaluation, and probability expressions. |
| **Qualifying Total** | The sum of all face values shown by hit dice in a single roll (e.g., three dice showing target value 6 yields a qualifying total of 18). |
| **Threshold** | The minimum qualifying total a roll must produce to "pass"—either an escalating fixed value (6, 12, 18...) or any exact multiple of the base. |
| **Hard Pity** | A guaranteed-hit mechanic that triggers when a pool has gone `hardPityCap` consecutive rolls without any die showing the target value, forcing one die to show the target on the next roll. |
| **Soft Pity** | A probability-boost curve that begins after `softPityStart` consecutive misses and linearly increases each die's target-hit chance toward certainty as the miss count approaches `hardPityCap`. |
| **Weight** | A multiplier (0 or higher) on the probability of rolling a specific face value on a specific die. 1.0 = normal; 2.0 = twice as likely; 0.5 = half as likely. |

---

## 3. Project Setup

### 1. Verify Plugin Properties

Open the Construct 3 editor and add DiceRoll as a plugin. In the plugin's properties panel, configure:

- **Default Die Faces** — Face count for new pools (typically 6)
- **Default Target Value** — Target face for new pools (typically 6)
- **Threshold Mode** — `escalating_tier` (6, 12, 18...) or `cumulative_multiples` (any multiple passes)
- **Threshold Base** — The base increment (typically 6)
- **Default Hard Pity Cap** — Consecutive misses that trigger guarantee (typically 10)
- **Default Soft Pity Start** — Consecutive misses before boost (typically 7)
- **Debug Mode** — Log rolls to console (disable for release)

### 2. Create Your First Pool

In your first event:

```
Event: On game start
  Action: DiceRoll -> Create Pool -> "combat", 6, 6, 6
  // Creates pool "combat" with 6 d6 dice targeting value 6
```

### 3. Roll and Check Results

When you want to roll:

```
Event: Player presses spacebar
  Action: DiceRoll -> Roll -> "combat"
  // On the same frame, triggers fire (OnRollCompleted, OnTargetHit if hits > 0, OnThresholdMet/Failed)

Event: DiceRoll -> On Roll Completed for pool ""
  // Fires immediately after any pool rolls (empty string = all pools)
  Action: Text -> Set text to "Hits: " & DiceRoll.TargetHitCount("combat")
```

---

## 4. Plugin Properties

| Property | Type | Default | Description |
|---|---|---|---|
| Default Die Faces | Integer | 6 | Face count used when `Create Pool` is called without specifying per-die faces. |
| Default Target Value | Integer | 6 | Target face value applied to newly created pools. |
| Threshold Mode | Combo | `escalating_tier` | How the threshold system evaluates a roll. Options: `escalating_tier` (6, 12, 18...) or `cumulative_multiples` (any multiple of base passes). |
| Threshold Base | Integer | 6 | The base value for threshold calculations. In escalating mode, tier 0 = base, tier 1 = base × 2. In cumulative mode, any multiple of this value passes. |
| Default Hard Pity Cap | Integer | 10 | Consecutive-miss count at which hard pity guarantees a target hit on newly created pools. Can be overridden per-pool via `Configure Pity`. |
| Default Soft Pity Start | Integer | 7 | Consecutive-miss count at which the soft pity probability boost begins on newly created pools. Must be < Default Hard Pity Cap. |
| Debug Mode | Boolean | false | Logs every roll result, pity state change, and threshold evaluation to the console prefixed `[DiceRoll]`. Disable before release. |

---

## 5. Pool Management

**Pools are named collections of dice.** Each pool tracks its own dice, target value, pity state, last roll result, and weight map. Create, destroy, and modify pools as your game flow requires—add dice when the player gains items, remove them when penalties apply.

### Creating Pools

Use `Create Pool` to set up a new pool with identical dice:

```
Event: Game starts
  Action: DiceRoll -> Create Pool -> "combat", 4, 6, 6
  // Pool "combat": 4 d6 dice, targeting value 6 (success)
  
  Action: DiceRoll -> Create Pool -> "loot", 1, 100, 1
  // Pool "loot": 1 d100 die, targeting value 1 (rare drop)
```

If you need mixed-face dice or want to load a complex configuration, use `Create Pool (from JSON)`:

```
// Pseudocode; stringify the object before passing
const poolDef = {
  "id": "boss",
  "dice": [6, 6, 10, 20],
  "targetValue": 10,
  "hardPityCap": 15,
  "softPityStart": 10,
  "pityEnabled": true
};

Action: DiceRoll -> Create Pool (from JSON) -> stringify(poolDef)
// Pool has one d6, one d6, one d10, one d20, targeting 10
```

### Modifying Pool Composition

Add or remove dice dynamically:

```
Event: Player clicks upgrade "Add Die"
  Action: DiceRoll -> Add Die -> "combat", 6
  // Appends one d6 to the combat pool
  
  Action: DiceRoll -> Remove Die -> "combat", 0
  // Removes the first die from the pool
  
  Action: DiceRoll -> Resize Pool -> "combat", 3, 4
  // Replaces all dice with 3 d4 dice (resets weights to uniform)
```

### Changing the Target Value

When a pool's success condition changes:

```
Event: Boss enters phase 2
  Action: DiceRoll -> Set Target Value -> "combat", 5
  // Now only results of 5 count as hits (harder phase)
  // Probability expressions update immediately
```

### Setting the Active Pool

For shorthand in triggers and some expressions, designate a pool as active:

```
Event: Game start
  Action: DiceRoll -> Set Active Pool -> "combat"

Event: Player presses spacebar
  Action: DiceRoll -> Roll -> ""
  // A blank Pool ID rolls the active pool — equivalent to Roll("combat")
```

---

## 6. Rolling Dice

**Rolling is the core mechanic.** When you call `Roll`, the plugin rolls all dice in the pool (applying weights if set), counts how many hit the target value, evaluates the threshold, updates the miss counter, applies pity if enabled, and fires all relevant triggers in the same frame.

### Basic Rolling

```
Event: Player presses spacebar
  Action: DiceRoll -> Roll -> "combat"
  // All dice in pool roll; result snapshot is captured

Event: DiceRoll -> On Roll Completed for pool ""
  // Trigger fires immediately
  Action: Text.HitCount -> Set text to DiceRoll.TargetHitCount("combat")
  Action: Text.Total -> Set text to DiceRoll.RollSum("combat")
```

### Rerolling Specific Dice

The single **Reroll** action handles every kind of partial reroll through its
*What To Reroll* dropdown:

- **Misses** — reroll only the dice that did not hit. Re-evaluates the threshold and re-fires `OnRollCompleted` + `OnThresholdMet`/`OnThresholdFailed`.
- **Hits** — reroll only the dice that hit. Also re-evaluates the threshold.
- **Single die** — reroll one die by the index given in the *Die Index* parameter. Refreshes the result so expressions stay accurate, but does **not** fire the threshold triggers — only `OnDieRerolled`.

```
Event: Player clicks "Try Again" after a failed roll
  Action: DiceRoll -> Reroll -> "combat", Misses
  // Only the dice that missed reroll; threshold is re-evaluated
  // OnThresholdMet or OnThresholdFailed fires again

Event: Some game rule requires rerolling successes
  Action: DiceRoll -> Reroll -> "combat", Hits

Event: Spell allows one die reroll
  Action: DiceRoll -> Reroll -> "combat", Single die, 0
  // Only the Die Index parameter (0 here) matters for "Single die"
  // OnDieRerolled fires; threshold triggers do not
```

### Force Die Results

In tutorials or scripted sequences, force specific die outcomes:

```
Event: Tutorial mode
  Action: DiceRoll -> Force Die Result -> "combat", 0, 6
  // Set die at index 0 to show 6 without rolling
  // OnRollCompleted fires but threshold is not re-evaluated
```

### Iterating Dice Results

To read every individual die result in the event sheet, use `DiceCount` with a `Repeat` loop:

```
Event: DiceRoll -> On Roll Completed for pool ""
  Repeat DiceRoll.DiceCount("combat") times
    Text.Results -> Append "Die " & loopindex & ": " & DiceRoll.DiceResult("combat", loopindex) & newline
```

This avoids hard-coding the expected die count. Use `Pool Exists` to guard the loop if the pool may not exist yet.

---

## 7. Weighted Dice

**Weights allow individual dice to favor certain face values.** A weight of 2.0 on face 6 makes that face twice as likely to roll; 0.5 makes it half as likely. Weights update probability calculations instantly without re-rolling.

### Setting Individual Weights

```
Event: Player gains "Cursed Die" item
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 1, 5
  // Die 0 in pool "combat": face 1 has weight 5 (cursed)
  // All other faces stay at weight 1.0
  
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 6, 0.5
  // Face 6 on die 0: weight 0.5 (less likely to roll high)
```

### Loading Weights from JSON

For complex weight distributions, use JSON:

```
// Pseudocode; stringify before passing
const weights = {
  "1": 0.5,
  "2": 0.5,
  "3": 0.5,
  "4": 0.5,
  "5": 0.5,
  "6": 3
};

Event: Apply "Lucky Die" enchantment
  Action: DiceRoll -> Set Die Weights (from JSON) -> "combat", 1, stringify(weights)
  // Die 1: faces 1-5 have weight 0.5, face 6 has weight 3
```

### Querying Weights

```
Event: Display weight of a face
  Text.Weight -> Set text to DiceRoll.DieWeight("combat", 0, 6)
  // Returns the weight value (e.g., 2.0)
```

### Resetting Weights

```
Event: Curse ends
  Action: DiceRoll -> Reset Weights -> "combat", 0
  // Die 0 reverts to all weights = 1.0
  
  Event: All curses lift
  Action: DiceRoll -> Reset Weights -> "combat", -1
  // Die index -1 reverts every die in the pool to uniform
```

---

## 8. Threshold System

**The threshold system determines whether a roll "passes."** In `escalating_tier` mode, each tier raises the bar (6, 12, 18...); in `cumulative_multiples` mode, any multiple of the base passes. Threshold evaluation is automatic on every roll; you decide when to advance tiers or change the base.

### Escalating Tier Mode

Ideal for boss phases or rogue-like difficulty ramps:

```
// In plugin properties: Threshold Mode = "escalating_tier", Threshold Base = 6

Event: Game start
  Action: DiceRoll -> Set Active Pool -> "boss_phase"
  // Threshold tier starts at 0, so threshold = 6 * (0 + 1) = 6

Event: DiceRoll -> On Threshold Met for pool ""
  Text.Result -> Set text to "Phase passed! Tier: " & DiceRoll.CurrentThresholdTier
  Action: DiceRoll -> Advance Threshold
  // Next threshold = 6 * (1 + 1) = 12

Event: DiceRoll -> On Threshold Failed for pool ""
  Text.Result -> Set text to "Phase failed! Try again."
  // Threshold stays at current tier; player retries
```

### Cumulative Multiples Mode

Ideal for games where any successful result (any multiple) counts as passing:

```
// In plugin properties: Threshold Mode = "cumulative_multiples", Threshold Base = 6

Event: Player rolls 3d6 targeting 6
  Action: DiceRoll -> Roll -> "combat"
  // Qualifying total could be 6, 12, 18, 24... all pass

Event: DiceRoll -> On Threshold Met for pool ""
  Text.Result -> Set text to "Success! Total: " & DiceRoll.QualifyingTotal
  // Any roll with total divisible by 6 passes
```

### Changing Threshold Dynamically

```
Event: Game difficulty increases
  Action: DiceRoll -> Set Threshold Base -> 10
  // In escalating_tier mode, all thresholds recalculate based on new base
  // In cumulative_multiples mode, the new base is the divisor going forward
```

### Querying Current Threshold

```
Event: Display difficulty bar
  ProgressBar.Value -> Set to DiceRoll.CurrentThreshold / 20
  // Show the current threshold value
```

---

## 9. Pity System

**Pity is a fairness mechanism.** Hard pity guarantees a hit after N consecutive misses; soft pity gradually increases the probability as the miss count climbs. Pity is off by default; enable it per-pool.

### Hard Pity

Hard pity forces one die to show the target value when the consecutive-miss counter reaches the hard pity cap:

A single **Configure Pity** action turns pity on (or off) and sets both
thresholds at once. Its parameters are: pool ID, *Enabled*, *Hard Pity Cap*,
and *Soft Pity Start*.

```
Event: Enable pity for "loot" pool
  Action: DiceRoll -> Configure Pity -> "loot", True, 90, 0
  // Enabled, hard cap 90, soft start 0 (no soft boost)
  // After 90 consecutive rolls with no hits, the next roll guarantees at least one hit

Event: DiceRoll -> On Pity Activated for pool ""
  // Hard pity fired this roll
  Animation.Pity -> Play "golden_flash"
  Sound -> Play "pity_chime"
  Text.Info -> Set text to "Guaranteed hit! Pity counter resets."
```

### Soft Pity

Soft pity boosts the probability of each die hitting as the miss count approaches the hard pity cap:

```
Event: Game starts
  Action: DiceRoll -> Configure Pity -> "banner", True, 90, 74
  // Enabled, hard cap 90, soft start 74
  // After 74 misses, probability increases linearly until hard pity at 90

Event: Display pity status
  Text.Probability -> Set text to "Rate: " & int(DiceRoll.AdjustedTargetProbability("banner") * 100) & "%"
  // Shows base rate (1%) initially, climbs to 100% at 90 misses
```

### Querying Pity State

```
Event: Display pity counter
  Text.Counter -> Set text to DiceRoll.ConsecutiveMisses("banner")
  // Shows how many consecutive misses (before reset)

Event: Check if pity fired this roll
  Condition: Compare > 0 = DiceRoll.HardPityFired("banner")
  Action: Text -> Set text to "GUARANTEED!"

Event: Check if soft pity is active
  Condition: Compare > 0 = DiceRoll.SoftPityActive("banner")
  Action: Text -> Set text to "Pity boost active!"
```

### Disabling Pity

```
Event: Exit pity-enabled game mode
  Action: DiceRoll -> Configure Pity -> "banner", False, 90, 74
  // Enabled = False turns pity off; miss counter still increments but has no effect
  // Re-enabling pity resumes from the current counter (no reset)
```

---

## 10. Probability Calculations

**Probability expressions are live math.** They recalculate instantly when pool configuration changes, reflecting current weights, pity boosts, and die counts. Use them to display odds to the player before they commit to an action.

### Target Hit Probability

Probability of at least one die showing the target value:

```
Event: Display odds before player commits
  Text.Odds -> Set text to int(DiceRoll.TargetHitProbability("combat") * 100) & "% chance"
  // Reads current pool config, weights, and pity state
  // Updates the instant a weight or die is added/removed
```

### Exact Hit Probability

Probability of exactly N dice showing the target value (uniform pools only):

```
Event: Show distribution
  Text.ExactTwo -> Set text to "Exactly 2 hits: " & int(DiceRoll.ExactHitProbability("combat", 2) * 100) & "%"
  // Calculates C(n,k) * p^k * (1-p)^(n-k)
  // Mixed-face pools return 0
```

### At Least Hit Probability

Probability of at least N dice showing the target value (uniform pools only):

```
Event: Show threshold success odds
  Text.AtLeast -> Set text to "At least 3 hits: " & int(DiceRoll.AtLeastHitProbability("combat", 3) * 100) & "%"
  // Sum of probabilities from k=3 to k=n
  // Mixed-face pools return 0
```

### Adjusted Probability (with Pity)

Probability of hitting the target, adjusted for current pity boost:

```
Event: Player sees pity boost in real time
  Text.PityBoost -> Set text to int(DiceRoll.AdjustedTargetProbability("banner") * 100) & "%"
  // If hard pity cap is reached, returns 1.0 (100%)
  // If soft pity is active, returns boosted probability
  // Otherwise, returns base probability
```

---

## 11. Actions Reference

### Pool Setup

| Action | Description |
|---|---|
| Create Pool | Creates a new pool of identical dice. Parameters: pool ID, die count, faces per die, target value. |
| Create Pool (from JSON) | Creates a pool from a JSON definition, supporting mixed-face dice and custom pity settings. |
| Destroy Pool | Removes a pool and all its state. Safe to call on a non-existent pool. |
| Add Die | Appends one die to a pool. Initializes its weight to uniform. |
| Remove Die | Removes a die by index, together with its weights. |
| Resize Pool | Replaces a pool's dice with a fresh set of identical dice. Resets all weights to uniform. |
| Set Target Value | Changes the target face value for a pool. Probabilities update instantly. |
| Set Active Pool | Designates the default pool used whenever a pool ID is left blank. |
| Clear All Pools | Destroys every pool and resets the threshold tier. |

> Every action that takes a Pool ID accepts a blank value, which resolves to the active pool (set with **Set Active Pool**, or set automatically by **Roll**).

### Rolling

| Action | Description |
|---|---|
| Roll | Rolls all dice in a pool, evaluates the threshold, and fires triggers. A blank pool ID rolls the active pool. |
| Reroll | Rerolls part of the last roll. *What To Reroll*: **Misses** or **Hits** (both re-evaluate the threshold) or **Single die** (uses *Die Index*; fires only `OnDieRerolled`). |
| Force Die Result | Forces a specific die to a fixed value without rolling. For tutorials and scripted sequences; does not re-evaluate the threshold. |

### Weights

| Action | Description |
|---|---|
| Set Die Weight | Sets the weight for one face on one die. |
| Set Die Weights (from JSON) | Loads all face weights for a die from a JSON object. |
| Reset Weights | Resets a die to uniform weights. Use a die index of **-1** to reset every die in the pool. |

### Threshold

| Action | Description |
|---|---|
| Advance Threshold | Moves to the next tier in escalating-tier mode. |
| Set Threshold Base | Changes the base value for threshold calculations. |

### Pity

| Action | Description |
|---|---|
| Configure Pity | Enables or disables pity and sets the hard cap and soft start in one action. Parameters: pool ID, *Enabled*, *Hard Pity Cap*, *Soft Pity Start*. |

---

## 12. Conditions and Triggers Reference

### Conditions

| Condition | Description |
|---|---|
| Pool Exists | True if a pool with the given ID has been created. Supports inversion (`Pool does not exist`). Use as a guard before operating on a pool. |

### Triggers

All triggers include a pool ID parameter that acts as a filter. Leave empty to trigger on any pool; specify a pool ID to trigger only for that pool.

| Trigger | Description |
|---|---|
| On Roll Completed | Fires immediately after a pool finishes rolling (all rolls, rerolls, forced results). |
| On Target Hit | Fires if the roll results in at least one die hitting the target value. |
| On Threshold Met | Fires if the qualifying total meets or exceeds the current threshold. |
| On Threshold Failed | Fires if the qualifying total is below the current threshold. |
| On Die Rerolled | Fires after a single die is rerolled. |
| On Pity Activated | Fires if hard pity forces a hit on this roll. |
| On Soft Pity Entered | Fires the first time soft pity boost becomes active for a pool. |

---

## 13. Expressions Reference

### State and Result Expressions

| Expression | Returns | Description |
|---|---|---|
| DiceResult(poolId, dieIndex) | number | Face value of a specific die from the last roll. |
| DiceCount(poolId) | number | Number of dice in the pool. Use with a Repeat loop and DiceResult to iterate all results. Pass empty string to use the active pool. |
| TargetHitCount(poolId) | number | How many dice showed the target value. |
| TargetHitSum(poolId) | number | Sum of face values of hit dice only. |
| RollSum(poolId) | number | Sum of all dice face values (hits and misses). |
| QualifyingTotal(poolId) | number | The value compared against threshold (same as TargetHitSum). |
| IsThresholdMet(poolId) | number | 1 if last roll met threshold, 0 otherwise. |
| ConsecutiveMisses(poolId) | number | Count of consecutive rolls without any target hits. |
| HardPityFired(poolId) | number | 1 if hard pity forced a hit on last roll, 0 otherwise. |
| SoftPityActive(poolId) | number | 1 if soft pity boost was active on last roll, 0 otherwise. |
| CurrentThreshold | number | The current threshold value (based on tier or base). |
| CurrentThresholdTier | number | The current threshold tier (escalating_tier mode only). |
| EnteredPoolId | string | The pool ID that most recently fired a trigger. |

### Weight Expressions

| Expression | Returns | Description |
|---|---|---|
| DieWeight(poolId, dieIndex, faceValue) | number | Current weight for a specific face on a specific die. |

### Probability Expressions

| Expression | Returns | Description |
|---|---|---|
| TargetHitProbability(poolId) | number | Probability of at least one die hitting (0-1), accounting for weights. |
| AtLeastHitProbability(poolId, count) | number | Probability of at least count dice hitting (0-1). Uniform pools only. |
| ExactHitProbability(poolId, count) | number | Probability of exactly count dice hitting (0-1). Uniform pools only. |
| AdjustedTargetProbability(poolId) | number | Target hit probability adjusted for current pity state (0-1). |

---

## 14. System Use Cases

### Pool Management System

The pool management system handles creation, modification, and destruction of named dice collections.

**Use Case 1: Dynamic Dice Budget**

A roguelite grants dice as rewards. Each relic adds a die to the pool.

```
Event: Player picks up "Extra Die" relic
  Action: DiceRoll -> Add Die -> "score", 6
  Text.Status -> Set text to "You now roll " & int(DiceRoll.TargetHitProbability("score") * 100) & "% for a hit!"
  // Probability updates instantly; no re-roll needed
```

**Use Case 2: Mixed-Face Pools**

Some enemies have d6 and d10 defense dice rolled together.

```
Event: Encounter goblin boss
  const config = {
    "id": "boss_defense",
    "dice": [6, 6, 10],
    "targetValue": 4
  };
  Action: DiceRoll -> Create Pool (from JSON) -> stringify(config)
```

**Use Case 3: Cleaning Up Pools**

When exiting a level, destroy all active pools.

```
Event: Level exit
  Action: DiceRoll -> Clear All Pools
  // All pools destroyed; threshold resets to tier 0
```

### Rolling System

The rolling system executes dice rolls, applies weights and pity, and evaluates thresholds.

**Use Case 1: Simple Attack Roll**

Player attacks; if they hit, play success animation.

```
Event: Player clicks attack button
  Action: DiceRoll -> Roll -> "attack"

Event: DiceRoll -> On Target Hit for pool ""
  Sprite.Effect -> Play animation "hit_flash"
  Sound -> Play "sword_hit"
  Enemy -> Subtract DiceRoll.TargetHitCount("attack") from health
```

**Use Case 2: Reroll on Partial Success**

Player sees 2 hits out of 6 rolls and decides to reroll the misses.

```
Event: Player clicks "push your luck"
  Action: DiceRoll -> Reroll -> "dice", Misses
  // Only the 4 misses reroll; threshold re-evaluated

Event: DiceRoll -> On Threshold Met for pool ""
  Text.Result -> Set text to "Success! Total:" & DiceRoll.QualifyingTotal("dice")
```

**Use Case 3: Tutorial Scripted Sequence**

Guarantee specific rolls during onboarding.

```
Event: Tutorial: explain critical hits
  Action: DiceRoll -> Force Die Result -> "tutorial_dice", 0, 6
  Action: DiceRoll -> Force Die Result -> "tutorial_dice", 1, 6
  // Both dice forced to 6; player sees guaranteed success
  Text -> Set text to "You rolled double 6!"
```

### Threshold System

The threshold system automatically evaluates whether a roll passes based on escalating tiers or cumulative multiples.

**Use Case 1: Escalating Boss Phases**

Each boss phase requires a higher qualifying total.

```
// Plugin properties: Threshold Mode = escalating_tier, Base = 10

Event: Boss fight starts
  Action: DiceRoll -> Create Pool -> "boss", 4, 6, 6
  Text.Phase -> Set text to "Phase 1: Need 10"

Event: DiceRoll -> On Threshold Met for pool ""
  Boss -> Set health to 50
  Action: DiceRoll -> Advance Threshold
  Text.Phase -> Set text to "Phase 2: Need " & DiceRoll.CurrentThreshold
```

**Use Case 2: Cumulative Multiples (Board Game)**

Any result that is a multiple of 6 counts as passing.

```
// Plugin properties: Threshold Mode = cumulative_multiples, Base = 6

Event: Player rolls
  Action: DiceRoll -> Roll -> "movement"

Event: DiceRoll -> On Threshold Met for pool ""
  Text -> Set text to "Success! Moved " & DiceRoll.QualifyingTotal("movement") & " spaces"
```

### Pity System

The pity system ensures fairness by guaranteeing hits or boosting probability after prolonged streaks.

**Use Case 1: Gacha Pity Display**

Show pity status in real time as pull count climbs.

```
Event: Each frame
  Text.Pulls -> Set text to DiceRoll.ConsecutiveMisses("banner")
  Text.Rate -> Set text to int(DiceRoll.AdjustedTargetProbability("banner") * 100) & "%"
  // Shows 1% initially, climbs to 100% at 89 misses (with hard cap at 90)

Event: DiceRoll -> On Pity Activated for pool ""
  ProgressBar -> Set value to 100
  Animation.Pity -> Play "golden_flash"
```

**Use Case 2: Persistence Across Sessions**

Save and restore pity state.

```
Event: Save game
  Save pity value: DiceRoll.ConsecutiveMisses("banner")

Event: Load game
  // DiceRoll loads from JSON automatically, including miss counter
```

### Probability System

Probability expressions update instantly when the pool or weights change, enabling real-time odds display.

**Use Case 1: Live Odds Before Commit**

Show success chance on a confirmation button.

```
Event: Player hovers over "Roll" button
  Text.Odds -> Set text to int(DiceRoll.TargetHitProbability("combat") * 100) & "% success"
  // If pool has 3 d6 targeting 6 (with no weights): ~42%
  // If soft pity is active: higher percentage

Event: Player adds a die via upgrade
  Action: DiceRoll -> Add Die -> "combat", 6
  Text.Odds -> Set text to int(DiceRoll.TargetHitProbability("combat") * 100) & "% success"
  // Odds updated instantly; now ~63%
```

**Use Case 2: Distribution Breakdown (Uniform Pools)**

Show how many hits are most likely.

```
Event: Display distribution
  For i = 0 to 6
    Text -> Append int(DiceRoll.ExactHitProbability("dice", i) * 100) & "% chance of exactly " & i & " hits\n"
  // For 6 d6 targeting 6, shows distribution of likely hit counts
```

---

## 15. Game Use Cases

### 1. Farkle/Zilch Push-Your-Luck

**Scenario:** Player rolls 6d6 targeting sixes. After each roll, they see hit count and can choose to bank or reroll misses.

```
Layer structure:
  UI
    ScoreDisplay
    OddsDisplay
    RollButton
  Game
    Board
```

```
Event: Start game
  Action: DiceRoll -> Create Pool -> "farkle", 6, 6, 6
  Text.Rules -> Set text to "Bank your points or reroll misses!"

Event: Player clicks Roll
  Action: DiceRoll -> Roll -> "farkle"

Event: DiceRoll -> On Roll Completed for pool ""
  Text.HitCount -> Set text to "Hits: " & DiceRoll.TargetHitCount("farkle")
  Text.Points -> Set text to "Points: " & DiceRoll.TargetHitSum("farkle")
  Text.Odds -> Set text to "Reroll odds: " & int(DiceRoll.TargetHitProbability("farkle") * 100) & "%"

Event: Player clicks Bank
  Global.Score -> Add DiceRoll.TargetHitSum("farkle")

Event: Player clicks Reroll
  Action: DiceRoll -> Reroll -> "farkle", Misses
  // Misses reroll; threshold evaluated; odds update instantly
```

**Note:** In push-your-luck games, querying probability before re-rolling lets the player make an informed gamble. The odds change the moment misses reroll, so update the display after every reroll.

### 2. Roguelite Escalating Difficulty

**Scenario:** Each level requires a higher score total. Relics add dice during the run.

```
Layer structure:
  UI
    DifficultyBar
    DiceCount
  Game
    Arena
    Loot
```

```
Event: Level start
  Global.Level -> Set to 1
  Action: DiceRoll -> Create Pool -> "score", 2, 6, 6
  Action: DiceRoll -> Set Threshold Base -> Global.Level * 6
  // Level 1: threshold = 6; Level 2: 12; etc.

Event: Each frame
  ProgressBar.Difficulty -> Set value to DiceRoll.QualifyingTotal("score") / DiceRoll.CurrentThreshold

Event: Score evaluation
  Action: DiceRoll -> Roll -> "score"

Event: DiceRoll -> On Threshold Met for pool ""
  Global.Level -> Add 1
  Spawn Loot
  Text -> Set text to "Level passed! Difficulty increased."

Event: DiceRoll -> On Threshold Failed for pool ""
  Restart level

Event: Player picks up "Extra Die" relic
  Action: DiceRoll -> Add Die -> "score", 6
  // Dice count increases; probability increases; difficulty curve smooths
```

**Note:** Escalating tier mode is ideal for roguelites where the player must keep growing stronger each run to progress.

### 3. Gacha Banner with Hard/Soft Pity

**Scenario:** Pull for rare items. Hard pity at 90 pulls; soft pity from 74 pulls onward.

```
Layer structure:
  UI
    PullButton
    PityCounter
    RateDisplay
  Gacha
    Results
```

```
Event: Initialize banner
  Action: DiceRoll -> Create Pool -> "banner", 1, 100, 1
  // 1 d100 targeting 1 (1% base rate for rare)
  Action: DiceRoll -> Configure Pity -> "banner", True, 90, 74
  // Pity on, hard cap 90, soft start 74 — all in one action

Event: Player clicks Pull
  Action: DiceRoll -> Roll -> "banner"

Event: DiceRoll -> On Target Hit for pool ""
  Result -> Show rare animation

Event: DiceRoll -> On Pity Activated for pool ""
  Result -> Show guaranteed animation (golden glow)
  DiceRoll.ConsecutiveMisses("banner") -> Reset to 0

Event: Display banner info
  Text.PullCount -> Set text to DiceRoll.ConsecutiveMisses("banner") & " / 90"
  Text.Rate -> Set text to int(DiceRoll.AdjustedTargetProbability("banner") * 100) & "%"
  // Starts at 1%, climbs to 100% at pull 89
```

**Note:** Hard pity guarantees a hit and resets the counter automatically (miss counter increments only on misses). Save the miss count to persist across app restarts.

### 4. Weighted Curse Dice

**Scenario:** Player has a normal d6 and a cursed d6 that favors low rolls.

```
Event: Equip cursed die
  Action: DiceRoll -> Add Die -> "combat", 6

  // Set cursed die (index 1) to favor low values
  Action: DiceRoll -> Set Die Weight -> "combat", 1, 1, 3
  Action: DiceRoll -> Set Die Weight -> "combat", 1, 2, 3
  Action: DiceRoll -> Set Die Weight -> "combat", 1, 3, 3
  Action: DiceRoll -> Set Die Weight -> "combat", 1, 4, 0.5
  Action: DiceRoll -> Set Die Weight -> "combat", 1, 5, 0.5
  Action: DiceRoll -> Set Die Weight -> "combat", 1, 6, 0.1

Event: Roll
  Action: DiceRoll -> Roll -> "combat"
  Text.Result -> Set text to "Normal: " & DiceRoll.DiceResult("combat", 0) & " / Cursed: " & DiceRoll.DiceResult("combat", 1)

Event: Curse lifts
  Action: DiceRoll -> Reset Weights -> "combat", 1
  // Cursed die reverts to uniform (all weights = 1.0)
```

**Note:** Weights are per-face, per-die. If you want to affect only one die in a multi-die pool, target its index. Probability expressions account for weights instantly.

### 5. Multi-Pool Combat

**Scenario:** Player rolls for attack and defense separately; both need to hit threshold.

```
Event: Combat round starts
  Action: DiceRoll -> Create Pool -> "attack", 3, 6, 5
  Action: DiceRoll -> Create Pool -> "defense", 2, 6, 4
  Action: DiceRoll -> Set Threshold Base -> 6

Event: Player attacks
  Action: DiceRoll -> Roll -> "attack"
  Action: DiceRoll -> Roll -> "defense"
  // Both fire their own triggers

Event: DiceRoll -> On Threshold Met for pool ""
  Condition: Compare -> DiceRoll.EnteredPoolId = "attack"
  Enemy -> Subtract DiceRoll.TargetHitSum("attack") from health
  
Event: DiceRoll -> On Threshold Met for pool ""
  Condition: Compare -> DiceRoll.EnteredPoolId = "defense"
  Player -> Add 10 to armor

Event: DiceRoll -> On Threshold Failed for pool ""
  Text -> Set text to DiceRoll.EnteredPoolId & " failed!"
```

**Note:** When multiple pools are active, use `EnteredPoolId` to identify which pool just triggered. Leave the pool ID parameter empty in conditions to catch all pools.

### Other Game Use Cases

**Roguelikes and roguelites** benefit from escalating threshold mechanics that require the player to continuously upgrade pool size or improve weights. Relics add dice or modify target values; the rising threshold creates natural difficulty scaling without hard-coded level gates.

**Turn-based RPGs** use pools as skill checks. Each character ability has a pool matched to their stats. Threshold determines critical success vs. ordinary success. Weights can represent cursed or enchanted equipment affecting roll distributions.

**Idle games** roll bonus production pools every tick. Pity ensures players don't go too long without rewards, smoothing perceived progression. Soft pity creates anticipation ("almost guaranteed!") that keeps players engaged.

**Gacha games** use hard/soft pity systems to balance fairness. DiceRoll removes manual pity implementation; miss counters persist across sessions and trigger displays update in real time.

**Deck builders** can model drawn cards as dice with weights. High-frequency cards have higher weights; rare cards lower. Redrawing is `Reroll` in Misses mode; the pool shrinks as cards are played.

**Puzzle games** use threshold as a score gate. Falling short by a few points triggers a "close but not quite" message; exceeding threshold by a margin unlocks bonus rewards. Weights represent board state modifiers (combo bonuses, power-ups).

**Card games** with simultaneous dice elements (e.g., hybrid card+dice systems) can roll multiple pools in parallel. Each player has their own pool; pools interact via threshold matching (higher roll wins).

**Board games** adapt naturally to DiceRoll. Movement uses `RollSum`; combat uses `TargetHitCount`; event triggers use threshold. Cumulative multiples mode is ideal for games where "any success" passes but higher rolls give bonuses.

**Narrative games** use pools to determine story outcomes. Probability display on choices lets players see odds before committing. Forced rolls during scripted sequences teach mechanics without randomness.

**Endless runners** scale difficulty by increasing pool weights or target values over time. Early waves have favorable odds; late waves require hard pity to keep players winning occasionally.

**Tower defense** uses pools to model tower attack patterns. Higher waves re-weight attack dice to favor hitting. Player upgrades add dice to defense pools.

**Mining/farming simulators** roll production pools each tick. Pity ensures the player eventually gets lucky streaks, maintaining satisfaction in systems with many ticks.

**Monster collection** games use banner pools to determine rare drops. Pity systems make collection feel achievable without grinding forever.

**Puzzle rogues** (like Slay the Spire) use pools for combat rolls. Deck state modifies pool weights (e.g., powered-up cards have higher weights). Threshold determines damage dealt.

**VNs with choices** show roll pools attached to choices. "Confess your feelings (30% success)" displays the actual odds, making choices feel less arbitrary.

**Hex-based strategy** games roll attack pools at combat phase. Terrain or abilities modify target values or weights. Multi-pool support lets both armies roll simultaneously.

**Click games** with prestige mechanics reset pools but increase base die counts per prestige level. Long-term progression emerges naturally from pool scaling.

**Incremental games** that track "lucky rolls" use pity to create rhythm. Players see pity approaching and check back more often, improving retention.

**Fighting games** with RNG elements use weighted pools for special move activation. Combos increase pool size; opponent difficulty increases weights on rare outcomes.

**Platformers with randomized powerups** use pools to determine which powerup drops. Weights favor recently-unfound powerups (soft pity mechanic); hard pity guarantees the missing powerup after N drops.

---

## 16. Scripting

DiceRoll exposes most actions and state-reading methods to JavaScript, allowing developers to build complex logic in C3 scripts rather than event sheets. This section shows how to access, call, and integrate DiceRoll from code.

### Accessing the Plugin Instance

DiceRoll is a single-global plugin, so there is only one instance per runtime. Access it via:

```javascript
// In a script or behavior
const diceroll = inst.DiceRoll;
// or if called from within a behavior on the same object
const diceroll = this.instance.DiceRoll;
```

Do NOT use the addon ID (`salmanshh_diceroll`). Plugin names are always drawn from the project, not the addon ID.

### Calling Actions from Script

All actions with `expose: true` are copied directly onto the instance prototype as PascalCase methods. Calling them from script produces identical side-effects to calling them from the event sheet.

Method names are derived from ACE file names:
- `a.CreatePool.js` > `CreatePool()`
- `a.SetDieWeight.js` > `SetDieWeight()`
- `c.OnRollCompleted.js` > `OnRollCompleted()` (conditions are also exposed)

**Method Signature** - Parameters match the ACE params in order:

```javascript
// Action: Create Pool > "combat", 4, 6, 6
diceroll.CreatePool("combat", 4, 6, 6);

// Action: Roll > "combat"
diceroll.Roll("combat");

// Action: Set Die Weight > "combat", 0, 6, 2
diceroll.SetDieWeight("combat", 0, 6, 2);

// Action: Resize Pool > "combat", 5, 4 (file is a.SetPoolDieCount.js)
diceroll.SetPoolDieCount("combat", 5, 4);

// Action: Configure Pity > "banner", enabled, hard cap 90, soft start 74
diceroll.ConfigurePity("banner", true, 90, 74);

// Action: Reset Weights > "combat", -1 (reset every die)
diceroll.ResetWeights("combat", -1);
```

**Combo Parameters** - If a parameter is a combo (dropdown), it arrives as a **0-based index**, not the label. The **Reroll** action's *What To Reroll* is the only combo you commonly pass from script: `0` = Misses, `1` = Hits, `2` = Single die.

```javascript
diceroll.Reroll("combat", 0);        // reroll misses (re-evaluates threshold)
diceroll.Reroll("combat", 1);        // reroll hits   (re-evaluates threshold)
diceroll.Reroll("combat", 2, 0);     // reroll the single die at index 0
```

### Reading State from Script

DiceRoll exposes camelCase getter methods for reading pool state. These are NOT the same as expressions; they are methods called directly on the instance:

**Pool and Roll Results:**

```javascript
// Returns the last roll result snapshot (or null if no roll yet)
const result = diceroll._getPoolResult("combat");
if (result) {
  console.log("Hit count:", result.targetHitCount);
  console.log("Total sum:", result.rollSum);
  console.log("Threshold met:", result.thresholdMet);
}

// Individual state queries
const hitCount = diceroll._getTargetHitCount("combat");
const hitSum = diceroll._getTargetHitSum("combat");
const rollSum = diceroll._getRollSum("combat");
const threshold = diceroll._isThresholdMet("combat") ? 1 : 0;
const die0 = diceroll._getDiceResult("combat", 0);
```

**Pity and Threshold State:**

```javascript
const misses = diceroll._getConsecutiveMisses("banner");
const hardPityFired = diceroll._getHardPityFired("banner") ? 1 : 0;
const softPityActive = diceroll._getSoftPityActive("banner") ? 1 : 0;
const currentThreshold = diceroll._getCurrentThreshold();
const thresholdTier = diceroll._thresholdTier;
```

**Weights:**

```javascript
const weight = diceroll._getDieWeight("combat", 0, 6);
console.log("Die 0 face 6 has weight:", weight);
```

**Probabilities:**

```javascript
const baseProb = diceroll._calculateTargetHitProbability("combat");
const adjustedProb = diceroll._getAdjustedTargetProbability("combat");
const atLeastTwo = diceroll._calculateAtLeastHitProbability("combat", 2);
const exactThree = diceroll._calculateExactHitProbability("combat", 3);

console.log("Base chance of hitting:", (baseProb * 100).toFixed(1) + "%");
console.log("With pity boost:", (adjustedProb * 100).toFixed(1) + "%");
```

### Listening to Events from Script

All triggers are exposed as event listeners. Use `addEventListener` to wire callbacks:

```javascript
diceroll.addEventListener("OnRollCompleted", () => {
  console.log("Roll finished. Hit count:", diceroll._getTargetHitCount(diceroll._getLastEnteredPoolId()));
});

diceroll.addEventListener("OnTargetHit", () => {
  console.log("At least one die hit!");
});

diceroll.addEventListener("OnThresholdMet", () => {
  console.log("Threshold passed!");
});

diceroll.addEventListener("OnThresholdFailed", () => {
  console.log("Threshold failed. Total:", diceroll._getQualifyingTotal(diceroll._getLastEnteredPoolId()));
});

diceroll.addEventListener("OnPityActivated", () => {
  console.log("Hard pity fired!");
});
```

Listeners are called every time the event fires. Use `diceroll._getLastEnteredPoolId()` or `diceroll._activePoolId` inside the listener to filter:

```javascript
diceroll.addEventListener("OnRollCompleted", () => {
  const poolId = diceroll._getLastEnteredPoolId();
  if (poolId === "combat") {
    console.log("Combat roll completed");
  }
});
```

### Looping Patterns

DiceRoll does not expose collection APIs in scripts. Pools are keyed by string ID, not indexed. If you need to iterate pools, store IDs in an array:

```javascript
// In your game startup
class GameState {
  constructor() {
    this.poolIds = [];
  }

  createPool(id, count, faces, target) {
    this.poolIds.push(id);
    diceroll.CreatePool(id, count, faces, target);
  }

  rollAll() {
    for (const id of this.poolIds) {
      diceroll.Roll(id);
    }
  }

  getResults() {
    const results = {};
    for (const id of this.poolIds) {
      results[id] = {
        hits: diceroll._getTargetHitCount(id),
        total: diceroll._getQualifyingTotal(id),
      };
    }
    return results;
  }
}

const gameState = new GameState();
gameState.createPool("combat", 3, 6, 6);
gameState.createPool("loot", 1, 100, 1);
gameState.rollAll();
console.log(gameState.getResults());
```

To iterate die results, loop over the individual die indices:

```javascript
function getAllDiceResults(poolId) {
  const pool = diceroll._getPool(poolId);
  if (!pool) return [];

  const results = [];
  for (let i = 0; i < pool.dice.length; i++) {
    results.push(diceroll._getDiceResult(poolId, i));
  }
  return results;
}

console.log(getAllDiceResults("combat"));  // e.g., [6, 3, 5]
```

### A Complete Example: Gacha Simulation

Here is a realistic class that demonstrates actions, state reading, and event listening:

```javascript
class GachaSimulator {
  constructor(dicerollPlugin) {
    this.diceroll = dicerollPlugin;
    this.pullCount = 0;
    this.rareCount = 0;
    this.history = [];

    // Set up listeners
    this.diceroll.addEventListener("OnTargetHit", () => this.onRarePull());
    this.diceroll.addEventListener("OnPityActivated", () => this.onPityActivated());
  }

  initializeBanner() {
    // Create pool: 1 d100, targeting 1 (1% base rate)
    this.diceroll.CreatePool("banner", 1, 100, 1);
    this.diceroll.ConfigurePity("banner", true, 90, 74);
    this.pullCount = 0;
    this.rareCount = 0;
  }

  pull() {
    this.diceroll.Roll("banner");
    this.pullCount++;

    const baseRate = (this.diceroll._calculateTargetHitProbability("banner") * 100).toFixed(1);
    const adjustedRate = (this.diceroll._getAdjustedTargetProbability("banner") * 100).toFixed(1);
    const misses = this.diceroll._getConsecutiveMisses("banner");

    const logEntry = {
      pullNumber: this.pullCount,
      hitThisRoll: this.diceroll._getTargetHitCount("banner") > 0,
      baseRate: baseRate + "%",
      adjustedRate: adjustedRate + "%",
      consecutiveMisses: misses,
      hardPityFired: this.diceroll._getHardPityFired("banner"),
    };

    this.history.push(logEntry);
    return logEntry;
  }

  onRarePull() {
    this.rareCount++;
    const misses = this.diceroll._getConsecutiveMisses("banner");
    console.log(`Rare pull #${this.rareCount}! (after ${misses} misses before this roll)`);
  }

  onPityActivated() {
    console.log(`Hard pity activated at pull ${this.pullCount}!`);
  }

  printStatistics() {
    console.log(`=== Gacha Simulation ===`);
    console.log(`Total pulls: ${this.pullCount}`);
    console.log(`Rare pulls: ${this.rareCount}`);
    console.log(`Average pulls per rare: ${(this.pullCount / this.rareCount).toFixed(1)}`);
    console.log(`Recent pulls:`, this.history.slice(-5));
  }

  runSimulation(count) {
    for (let i = 0; i < count; i++) {
      this.pull();
    }
    this.printStatistics();
  }
}

// Usage:
const gacha = new GachaSimulator(inst.DiceRoll);
gacha.initializeBanner();
gacha.runSimulation(180);  // Pull 180 times, analyze distribution
```

---

## 17. Advanced Random Integration

DiceRoll handles pool mechanics internally using C3's built-in random. **Advanced Random** is a separate Construct 3 system plugin that provides seeded and statistically shaped distributions. The two addons complement each other: Advanced Random generates numbers (weights, pool sizes, forced outcomes), and DiceRoll consumes them through its normal actions and expressions — all in the event sheet.

### Setup: Using DiceRoll with Advanced Random

Use this quick setup when combining both addons in a new project:

1. Add both plugins to the project: **DiceRoll** and **Advanced Random**.
2. Create your pool normally with DiceRoll (`Create Pool` / `Create Pool (from JSON)`).
3. Set an Advanced Random seed at a deterministic boundary (new run, encounter start, daily challenge start).
4. Feed Advanced Random expressions directly into DiceRoll actions (`Set Die Weight`, `Resize Pool`, `Force Die Result`).
5. Read DiceRoll probability expressions immediately after weight changes to refresh UI.

Example event flow:

```
Event: New run
  Action: AdvancedRandom -> Set seed -> RunSeed
  Action: DiceRoll -> Create Pool -> "combat", 4, 6, 6
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 6,
    max(0.1, AdvancedRandom.normal(1.6, 0.4))
  Text.Odds -> Set text to int(DiceRoll.TargetHitProbability("combat") * 100) & "%"
```

### Scripting Pattern (Both Addons)

When using C3 scripting, keep a reference to each plugin and route Advanced Random output into DiceRoll methods:

```javascript
const dr = inst.DiceRoll;
const ar = runtime.objects.AdvancedRandom;

// Seed AR for deterministic setup
ar.setSeed("run_2026_05_15");

// Build DiceRoll pool
dr.CreatePool("combat", 4, 6, 6);

// Generate AR-shaped weight and apply to DiceRoll
const w6 = Math.max(0.1, ar.normal(1.6, 0.4));
dr.SetDieWeight("combat", 0, 6, w6);

// Read live DiceRoll probability after applying weight
const hitChance = dr._calculateTargetHitProbability("combat");
console.log("Hit chance:", (hitChance * 100).toFixed(1) + "%");
```

If your Advanced Random addon exposes different script method names, use the same pattern: seed -> generate numeric value -> pass to DiceRoll action.

### How the Addons Fit Together

DiceRoll does not use Advanced Random's RNG for its own rolls. The connection is always an Advanced Random **expression passed directly as an argument** to a DiceRoll action. This means every integration pattern is just standard event sheet wiring.

| What you want | DiceRoll action | Advanced Random expression |
|---|---|---|
| Bias a die face | `Set Die Weight` | `AdvancedRandom.normal(mean, stdDev)` |
| Shift face weights over time | `Set Die Weight` in a loop | `AdvancedRandom.perlin(face * 0.1, time * 0.05)` |
| Guarantee a tutorial outcome | `Force Die Result` | `AdvancedRandom.random(1, 6)` with fixed seed |
| Seeded pool size for a run | `Resize Pool` | `AdvancedRandom.random(2, 8)` with run seed |
| Bias a specific die differently each room | `Set Die Weight` | `AdvancedRandom.random(0.5, 2.5)` after re-seeding |

### Why Integrate?

- **Shaped weight distributions** — Normal and triangular distributions let you create believable die biases (lucky d6 that favors 4–6, cursed die that peaks in the middle) without hand-tuning every face weight.
- **Temporal weight variation** — Perlin noise gives smooth, continuous weight shifts that create organic hot/cold streaks without hard cutoffs.
- **Seeded deterministic sequences** — Setting a seed before generating weights or forcing results makes the entire game run reproducible. The same seed produces the same encounter, the same tutorial, the same loot table.
- **Procedural run composition** — A roguelite can derive pool sizes, face counts, and starting weights from a single run seed, creating distinct but consistent character builds.

### Event Sheet Patterns

#### Pattern 1: Normal-Distributed Face Weights

Use `AdvancedRandom.normal()` to bias a die toward a mean face value. Faces near the mean get high weights; outliers get low weights. This makes the die "feel weighted" without manually tuning six numbers.

```
// Setup: "Lucky Die" enchantment — d6 biased toward rolling 5-6
// mean = 5.0, stdDev = 0.8 → faces 4-6 get high weights, 1-2 get low weights

Event: Player equips "Lucky Die"
  // Apply normal weight curve to die 0 in "combat" pool (faces 1–6)
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 1, max(0.1, AdvancedRandom.normal(5.0, 0.8))
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 2, max(0.1, AdvancedRandom.normal(5.0, 0.8))
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 3, max(0.1, AdvancedRandom.normal(5.0, 0.8))
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 4, max(0.1, AdvancedRandom.normal(5.0, 0.8))
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 5, max(0.1, AdvancedRandom.normal(5.0, 0.8))
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 6, max(0.1, AdvancedRandom.normal(5.0, 0.8))
  // Clamp to 0.1 minimum — weight of 0 would effectively remove the face

Event: Player unequips "Lucky Die"
  Action: DiceRoll -> Reset Weights -> "combat", 0
```

For pools with more dice or faces, drive this with a `Repeat` loop using `loopindex + 1` as the face value.

#### Pattern 2: Seeded Run — Consistent Pool Composition per Run

Set a run seed at the start, then use it to determine pool sizes and starting die counts. The same seed always produces the same run composition.

```
Variable: RunSeed (text)
Variable: StartingDieCount (number)

Event: New run starts
  Action: AdvancedRandom -> Set seed -> RunSeed
  // Derive pool size from seed: 2 to 5 dice
  Set StartingDieCount to int(AdvancedRandom.random(2, 6))
  Action: DiceRoll -> Create Pool -> "combat", StartingDieCount, 6, 6
  Text.RunInfo -> Set text to "Run seed: " & RunSeed & " | Starting dice: " & StartingDieCount

// Same seed → same StartingDieCount every time
// Sharing RunSeed with another player reproduces the same run
```

#### Pattern 3: Seeded Tutorial / Scripted Demo Sequence

Fix a seed before a scripted sequence, then use `Force Die Result` with Advanced Random expressions to produce the same predetermined outcomes regardless of underlying RNG state.

```
Event: Tutorial: "Show a critical hit"
  Action: AdvancedRandom -> Set seed -> "tutorial_crit_demo"
  // Force die 0 to show 6, die 1 to show 6
  Action: DiceRoll -> Force Die Result -> "tutorial_dice", 0, 6
  Action: DiceRoll -> Force Die Result -> "tutorial_dice", 1, 6
  Text.Hint -> Set text to "You rolled double 6! That's a critical hit."

Event: Tutorial: "Show a near-miss"
  Action: AdvancedRandom -> Set seed -> "tutorial_near_miss"
  // Force all dice to value 5 — one short of target 6
  Action: DiceRoll -> Force Die Result -> "tutorial_dice", 0, 5
  Action: DiceRoll -> Force Die Result -> "tutorial_dice", 1, 5
  Action: DiceRoll -> Force Die Result -> "tutorial_dice", 2, 5
  Text.Hint -> Set text to "So close! You needed 6s."
```

**Note:** `Force Die Result` fires `OnRollCompleted` but does not re-evaluate the threshold. Use regular `Roll` after the tutorial ends.

#### Pattern 4: Perlin Noise Weight Drift (Hot/Cold Streaks)

Perlin noise returns smooth values across a 2D field. Use one axis for the face value and the other for time, so weights drift naturally over rolls — creating organic hot and cold streaks.

```
Variable: RollTime (number, starts at 0)

Event: Player rolls (before Roll action)
  // Increment time axis for Perlin — controls how quickly weights drift
  Add 0.04 to RollTime

  // Apply Perlin weight to target face (face 6) on die 0
  // AdvancedRandom.perlin returns -1 to 1; map to weight range 0.3 to 2.0
  Action: DiceRoll -> Set Die Weight -> "banner", 0, 6,
    lerp(0.3, 2.0, (AdvancedRandom.perlin(6 * 0.15, RollTime) + 1) / 2)
  Action: DiceRoll -> Roll -> "banner"

Event: DiceRoll -> On Roll Completed for pool ""
  // Show the current weight so the player can see the drift
  Text.WeightDisplay -> Set text to "Current weight: " & round(DiceRoll.DieWeight("banner", 0, 6) * 100) / 100
```

Adjust the `RollTime` increment to control streak length: `0.01` = very slow drift (long streaks), `0.1` = fast drift (short streaks).

#### Pattern 5: Triangular Distribution for Balanced Loot Weights

A triangular distribution peaks at a mode value with hard minimum and maximum bounds. This is ideal for loot tables where the most common item should be clearly favored but outliers still appear.

```
// Loot pool: 1 d20 die, target = 1 (1/20 base rate for a rare)
// Bias the weight with a triangle that peaks at 2.0 weight, min 0.5, max 3.5

Event: Enter treasure room (apply loot luck)
  Action: DiceRoll -> Set Die Weight -> "loot", 0, 1,
    clamp(AdvancedRandom.triangle(0.5, 2.0, 3.5), 0.5, 3.5)
  // Probability display updates instantly — show the boosted rate
  Text.LootOdds -> Set text to int(DiceRoll.TargetHitProbability("loot") * 100) & "% drop chance"

Event: Leave treasure room (restore normal weights)
  Action: DiceRoll -> Reset Weights -> "loot", 0
  Text.LootOdds -> Set text to int(DiceRoll.TargetHitProbability("loot") * 100) & "% drop chance"
```

#### Pattern 6: Per-Encounter Die Bias (Seeded by Encounter ID)

Re-seed Advanced Random with each encounter's unique ID so every encounter has consistent but distinct weights.

```
Variable: EncounterID (text)   // e.g. "forest_boss_3"

Event: Encounter begins
  Action: AdvancedRandom -> Set seed -> EncounterID
  // Each encounter has a repeatable, consistent weight bias
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 6,
    clamp(AdvancedRandom.normal(1.0, 0.5), 0.2, 3.0)
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 5,
    clamp(AdvancedRandom.normal(1.0, 0.5), 0.2, 3.0)
  // Probability expression reflects the new weights immediately
  Text.HitChance -> Set text to int(DiceRoll.TargetHitProbability("combat") * 100) & "% hit chance"

Event: Encounter ends
  Action: DiceRoll -> Reset Weights -> "combat", -1
```

Players who replay the same encounter always face the same distribution. Changing `EncounterID` produces a different but reproducible bias.

#### Pattern 7: Daily Challenge Seed

Use the current date string as the seed so all players get the same die configuration for a daily challenge. The weights are consistent for the entire day and change automatically at midnight.

```
Variable: TodaySeed (text)

Event: Game starts
  // Format date as YYYYMMDD — same for every player on the same calendar day
  Set TodaySeed to year(date) & zeroPad(month(date), 2) & zeroPad(day(date), 2)
  Action: AdvancedRandom -> Set seed -> TodaySeed

  // Derive today's challenge pool size (3 to 6 dice)
  Set StartDice to 3 + int(AdvancedRandom.random(0, 4))
  Action: DiceRoll -> Create Pool -> "daily", StartDice, 6, 6

  // Apply today's weight bias to die 0 — different each day, same for everyone
  Action: DiceRoll -> Set Die Weight -> "daily", 0, 6,
    clamp(AdvancedRandom.normal(1.5, 0.6), 0.2, 3.0)
  Action: DiceRoll -> Set Die Weight -> "daily", 0, 1,
    clamp(AdvancedRandom.normal(0.8, 0.4), 0.1, 2.0)

  Text.Seed -> Set text to "Today's seed: " & TodaySeed
```

**Note:** Every player running the same game build on the same date produces identical die distributions. Publish the seed string as the "Daily Code" so players can share and compare results.

#### Pattern 8: Luck Stat Mapped to Weight Curve

Map a numeric luck stat (0–100) to the mean of a normal distribution applied to the target face. Higher luck shifts the curve toward favorable weights without making rolls deterministic.

```
Variable: PlayerLuck (number, 0-100)

Event: Equip gear or gain a buff
  Add 15 to PlayerLuck
  // Recalculate die 0 weights based on new luck value
  // luck=0 → mean face value ~2; luck=100 → mean face value ~5.5
  Set LuckMean to lerp(2.0, 5.5, PlayerLuck / 100)

  Action: DiceRoll -> Set Die Weight -> "combat", 0, 1,
    max(0.1, AdvancedRandom.normal(LuckMean, 1.2))
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 2,
    max(0.1, AdvancedRandom.normal(LuckMean, 1.2))
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 3,
    max(0.1, AdvancedRandom.normal(LuckMean, 1.2))
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 4,
    max(0.1, AdvancedRandom.normal(LuckMean, 1.2))
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 5,
    max(0.1, AdvancedRandom.normal(LuckMean, 1.2))
  Action: DiceRoll -> Set Die Weight -> "combat", 0, 6,
    max(0.1, AdvancedRandom.normal(LuckMean, 1.2))

  Text.Odds -> Set text to int(DiceRoll.TargetHitProbability("combat") * 100) & "% hit chance"
```

**Note:** Regenerate weights whenever luck changes (equip, level up, buff/debuff). The probability display updates automatically after the `Set Die Weight` calls, giving instant UI feedback.

#### Pattern 9: NPC Personality via Character Seed

Give each NPC a seeded die bias derived from their unique character ID. The same NPC always rolls with the same behavioral tendencies — aggressive NPCs favor high faces; cautious NPCs favor low.

```
Variable: NpcId (text)      // e.g. "bandit_chief_7"
Variable: NpcBias (number)  // 0.0 = cautious, 1.0 = aggressive

Event: Spawn NPC
  // Set NPC's personality seed
  Action: AdvancedRandom -> Set seed -> NpcId
  Set NpcBias to AdvancedRandom.random(0, 1)

  // High bias → high-face weights (aggressive); low bias → low-face weights (cautious)
  Set AggressiveMean to lerp(2.0, 5.5, NpcBias)
  Action: DiceRoll -> Create Pool -> "npc_" & NpcId, 3, 6, 5

  Repeat 6 times
    Action: DiceRoll -> Set Die Weight -> "npc_" & NpcId, 0,
      loopindex + 1, max(0.1, AdvancedRandom.normal(AggressiveMean, 1.0))

  Text.NpcInfo -> Set text to "NPC: " & NpcId & " | Aggression: " & int(NpcBias * 100) & "%"
```

**Note:** The NPC's bias persists for the entire encounter because the seed was only set once during spawn. No further AR calls are needed; the weights are baked into the DiceRoll pool.

#### Pattern 10: Multi-Phase Boss with Per-Phase Seeds

Each boss phase gets a distinct, reproducible seed so die weights change dramatically between phases. Phase 1 may favor low weights; phase 3 spikes weights to near-certainty on dangerous faces.

```
Variable: BossPhase (number, starts at 1)
Variable: BossId (text)   // e.g. "lich_king"

Function: ApplyBossPhaseWeights(phase)
  // Seed is boss + phase combination — deterministic per phase
  Action: AdvancedRandom -> Set seed -> BossId & "_phase" & phase

  // Phase multiplier: later phases have higher mean (more dangerous)
  Set PhaseMean to 1.0 + (phase - 1) * 1.5

  Action: DiceRoll -> Set Die Weight -> "boss_attack", 0, 6,
    clamp(AdvancedRandom.normal(PhaseMean, 0.5), 0.1, 4.0)
  Action: DiceRoll -> Set Die Weight -> "boss_attack", 0, 5,
    clamp(AdvancedRandom.normal(PhaseMean, 0.5), 0.1, 4.0)

Event: Boss transitions to next phase
  Add 1 to BossPhase
  Call ApplyBossPhaseWeights(BossPhase)
  Text.Phase -> Set text to "Phase " & BossPhase & " — " &
    int(DiceRoll.TargetHitProbability("boss_attack") * 100) & "% attack rate"
```

**Note:** Because the seed is deterministic per phase, returning to a phase (e.g. on a retry) restores the same weights. Players can learn phase patterns without them changing on each attempt.

#### Pattern 11: Crafting Quality Tiers

Use a triangular distribution to determine the quality weight of a crafting roll. Common materials peak at low-to-mid quality; rare reagents push the peak toward high quality.

```
Variable: MaterialQuality (text)   // "common", "uncommon", "rare", "legendary"

Event: Player crafts item
  // Select distribution parameters based on material quality
  Condition: MaterialQuality = "common"
    Set TriMin to 0.3 : Set TriMode to 0.7 : Set TriMax to 1.5

  Condition: MaterialQuality = "uncommon"
    Set TriMin to 0.6 : Set TriMode to 1.2 : Set TriMax to 2.0

  Condition: MaterialQuality = "rare"
    Set TriMin to 1.0 : Set TriMode to 2.0 : Set TriMax to 3.0

  Condition: MaterialQuality = "legendary"
    Set TriMin to 2.0 : Set TriMode to 3.5 : Set TriMax to 5.0

  // Apply the quality weight to the success face of the crafting die
  Action: DiceRoll -> Set Die Weight -> "crafting", 0, 6,
    clamp(AdvancedRandom.triangle(TriMin, TriMode, TriMax), TriMin, TriMax)

  Action: DiceRoll -> Roll -> "crafting"
  Text.Odds -> Set text to "Craft success: " & int(DiceRoll.TargetHitProbability("crafting") * 100) & "%"
```

**Note:** Reset die weights after each craft so material quality doesn't stack across attempts. `Reset Weights` restores face 6 to weight 1.0.

#### Pattern 12: Rubber-Band Difficulty Assist

After a defined losing streak, subtly shift weights toward the player's favor without breaking game balance or announcing the assist. Remove the assist as soon as the player wins.

```
Variable: ConsecutiveLosses (number)
Constant: AssistThreshold = 3   // Losses before assist kicks in

Event: Player loses a round
  Add 1 to ConsecutiveLosses

  Condition: ConsecutiveLosses >= AssistThreshold
    // Quietly boost target face weight based on how many losses stacked
    Set AssistStrength to min(ConsecutiveLosses - AssistThreshold + 1, 5) * 0.3
    Action: DiceRoll -> Set Die Weight -> "combat", 0, 6,
      1.0 + clamp(AdvancedRandom.normal(AssistStrength, 0.2), 0.0, 1.5)
    // No UI feedback — assist is invisible to the player

Event: Player wins a round
  Set ConsecutiveLosses to 0
  Action: DiceRoll -> Reset Weights -> "combat", 0
  // Assist removed immediately
```

**Note:** Using `AdvancedRandom.normal` to generate the assist amount (rather than a flat value) adds slight variance to the boost, making it less detectable. The assist grows each consecutive loss but is capped by the `min()` clamp.

#### Pattern 13: Card Draw Simulation via Weight Exhaustion

Simulate drawing cards from a deck by starting each face at weight 1.0 and reducing it to 0 when the "card" is drawn. Advanced Random shuffles the remaining distribution.

```
// Pool: 1 d6, representing a 6-card mini-deck
// Weight 1.0 = card in deck; weight 0.001 = card drawn (effectively removed)

Event: New deck
  Action: DiceRoll -> Create Pool -> "hand", 1, 6, 0   // target 0 = unused
  // All faces start uniform (default weights)

Variable: DrawnCards (array, initialized to [false, false, false, false, false, false])

Event: Player draws a card
  Action: DiceRoll -> Roll -> "hand"
  Set DrawnCard to DiceRoll.DiceResult("hand", 0)

  // Mark face as drawn
  Set DrawnCards[DrawnCard - 1] to true

  // Reduce that face weight to near-zero (remove from future draws)
  Action: DiceRoll -> Set Die Weight -> "hand", 0, DrawnCard, 0.001

  // Add slight AR variance to remaining faces to simulate shuffle feel
  Repeat 6 times
    Condition: DrawnCards[loopindex] = false
      Action: DiceRoll -> Set Die Weight -> "hand", 0, loopindex + 1,
        max(0.8, AdvancedRandom.normal(1.0, 0.15))

  Text.Card -> Set text to "Drew card: " & DrawnCard

Event: Deck reshuffled
  Set DrawnCards to [false, false, false, false, false, false]
  Action: DiceRoll -> Reset Weights -> "hand", 0
```

**Note:** The AR normal variance on remaining faces gives a slight organic shuffle feel. Cards drawn earlier in the session won't feel identical every time even when the remaining pool is the same size.

#### Pattern 14: Multiplayer Synchronized Rolls

Share a seed string with a remote client so both players generate identical die weights and see the same probability display — useful for turn-based multiplayer where visible fairness matters.

```
Variable: SharedSeed (text)   // received from server or host player

Event: Match starts (receive seed from server)
  Set SharedSeed to NetworkMessage.SeedPayload   // your network layer
  Action: AdvancedRandom -> Set seed -> SharedSeed

  // Both clients derive identical weights from the same seed
  Action: DiceRoll -> Set Die Weight -> "pvp_attack", 0, 6,
    clamp(AdvancedRandom.normal(1.2, 0.4), 0.3, 2.5)
  Action: DiceRoll -> Set Die Weight -> "pvp_attack", 0, 5,
    clamp(AdvancedRandom.normal(1.2, 0.4), 0.3, 2.5)

  Text.Fairness -> Set text to "Match seed: " & SharedSeed
  Text.Odds -> Set text to "Your attack hit chance: " &
    int(DiceRoll.TargetHitProbability("pvp_attack") * 100) & "%"
```

**Note:** Both clients must call `Set seed` with the same value before making any AR calls. Do not re-seed mid-match or the weight sequences diverge. The actual roll results are still locally random; only the weight setup is synchronized.

#### Pattern 15: Relic Stacking with Accumulated Weight Offsets

Each relic a player collects adds a small AR-generated bonus to a die's weight. Relics stack, so collecting more nudges the distribution progressively toward the target face.

```
Variable: RelicCount (number, starts at 0)

Event: Player collects a relic
  Add 1 to RelicCount
  // Each relic adds an AR-normal offset (mean 0.25, small variance)
  // — stacks directly on the current weight
  Set CurrentWeight to DiceRoll.DieWeight("combat", 0, 6)
  Set RelicBonus to max(0.0, AdvancedRandom.normal(0.25, 0.08))

  Action: DiceRoll -> Set Die Weight -> "combat", 0, 6,
    min(CurrentWeight + RelicBonus, 5.0)   // cap at 5x normal

  Text.Bonus -> Set text to "Relic bonus applied! Hit chance now: " &
    int(DiceRoll.TargetHitProbability("combat") * 100) & "%"

Event: New game / relic reset
  Set RelicCount to 0
  Action: DiceRoll -> Reset Weights -> "combat", 0
```

**Note:** Using `DiceRoll.DieWeight` to read the current weight before adding ensures bonuses stack multiplicatively with themselves across multiple relic pickups. The `min()` cap prevents absurd late-game probabilities.

#### Pattern 16: Zone-Based Loot Table via Zone Seed

Each zone in the game re-seeds AR with its zone ID to give the loot pool a distinct weight profile. Entering the same zone always restores the same distribution, keeping loot feeling zone-appropriate.

```
Variable: CurrentZone (text)   // e.g. "dungeon_crypt", "forest_canopy"

Function: ApplyZoneLootWeights(zoneId)
  Action: AdvancedRandom -> Set seed -> zoneId

  // Each zone seeds a different normal curve for its loot die
  // Dungeon zones: lower mean → harder to get rare drops
  // Surface zones: higher mean → more generous loot
  Set ZoneMean to AdvancedRandom.random(0.5, 2.5)

  Repeat 20 times
    // d20 pool; weight each face
    Action: DiceRoll -> Set Die Weight -> "loot", 0, loopindex + 1,
      max(0.1, AdvancedRandom.normal(ZoneMean, 0.7))

  Text.ZoneInfo -> Set text to zoneId & " drop rate: " &
    int(DiceRoll.TargetHitProbability("loot") * 100) & "%"

Event: Player enters a zone
  Set CurrentZone to ZoneObject.ID
  Call ApplyZoneLootWeights(CurrentZone)

Event: Player leaves a zone
  Action: DiceRoll -> Reset Weights -> "loot", -1
```

**Note:** The `ZoneMean` is derived from the seed rather than hard-coded, so a designer adding a new zone only needs to assign it a unique zone ID string — the weight curve emerges automatically from the seed.

### Key Limitations

- **DiceRoll's own rolls do not use Advanced Random's RNG.** Seeding Advanced Random only affects expressions you evaluate and pass to DiceRoll. DiceRoll's `Roll` action uses its own internal random, which is not seeded by Advanced Random. If you need fully seeded rolls, use `Force Die Result` with Advanced Random expressions instead of calling `Roll`.

- **Re-seeding resets the sequence.** Calling `Set seed` in the middle of a game resets Advanced Random's internal sequence. Weight values generated after the re-seed will be different from values generated before it. If weights need to stay stable across a session, generate and store them at setup time rather than re-computing on each roll.

- **`max()` wrap is required.** `AdvancedRandom.normal()` can return 0 or negative values on the tails of the distribution. A weight of 0 on a face effectively removes it from ever being rolled. Wrap with `max(0.1, ...)` or `clamp(0.1, ...)` to keep all faces reachable.

### Quick Reference

```
// Bias a face toward a mean value
DiceRoll.SetDieWeight("pool", dieIdx, face, max(0.1, AdvancedRandom.normal(mean, stdDev)))

// Smooth weight drift over time
DiceRoll.SetDieWeight("pool", dieIdx, face, lerp(0.3, 2.0, (AdvancedRandom.perlin(face * 0.15, time) + 1) / 2))

// Peaked weight with hard bounds
DiceRoll.SetDieWeight("pool", dieIdx, face, clamp(AdvancedRandom.triangle(min, mode, max), min, max))

// Deterministic forced result using AR seed
// (set seed first, then:)
DiceRoll.ForceRollResult("pool", dieIdx, int(AdvancedRandom.random(1, faces + 1)))

// Seeded pool size
DiceRoll.SetPoolDieCount("pool", int(AdvancedRandom.random(minDice, maxDice + 1)), 6)
```

### Best Practices

- **Set the seed before generating weights, not before rolling.** Advanced Random's seed controls its expressions. DiceRoll's `Roll` is unaffected. Seed at setup time (new run, new encounter, tutorial start) and let the weights persist.

- **Store weights, not seeds, when saving.** The weights DiceRoll holds are already in `_saveToJson`. There is no need to save the Advanced Random seed separately unless you need to regenerate weights after a load. If you do need to regenerate, save the seed as a game variable.

- **Use `Reset Weights` to clean up.** When an enchantment ends or an encounter resets, always call the reset action (die index `-1` resets every die). This ensures probability expressions reflect the real baseline rather than leftover AR-generated weights.

- **Show probability feedback.** After any `Set Die Weight` call, `DiceRoll.TargetHitProbability` immediately reflects the new distribution. Always update your odds display in the same event group where you apply weights.

---

## 18. Tips and Common Mistakes

- **Pool IDs are case-sensitive.** `"Combat"` and `"combat"` are different pools. Use lowercase consistently or store IDs in constants.

- **Weights do not auto-normalize.** If you set weight 0 on all faces of a die, `_rollWeightedDie` will always return the highest face. Set at least one face to a non-zero weight.

- **Soft pity boost is temporary.** It only applies during rolls when the miss count is between `softPityStart` and `hardPityCap`. Once the player hits (or hard pity fires), the boost disappears on the next roll.

- **Threshold is not automatic advancement.** `Advance Threshold` must be called explicitly by your event sheet. DiceRoll does not auto-advance; that decision belongs in game logic.

- **Rerolling updates threshold.** `Reroll` in **Misses** or **Hits** mode re-evaluates the threshold, so `OnThresholdMet` / `OnThresholdFailed` can fire again on a reroll. **Single die** mode refreshes the result values (so `IsThresholdMet` stays accurate) but fires only `OnDieRerolled` — it does not fire the threshold triggers.

- **Pity persists; misses do not reset automatically.** After hard pity fires (triggering `OnPityActivated`), the miss counter resets internally. But if you disable pity and re-enable it later, the counter resumes from where it was.

- **Pools are destroyed, not hidden.** `Destroy Pool` fully removes a pool; you cannot query its state afterward. Use `Create Pool` to rebuild if needed.

- **Probability expressions assume uniform face values.** `AtLeastHitProbability` and `ExactHitProbability` use binomial math and only work on pools where all dice have the same face count. Mixed-face or weighted pools return 0 or approximations.

- **JSON pool definitions must include `id`.** `Create Pool (from JSON)` requires the `id` field. Other fields are optional and fall back to defaults.

- **Empty pool ID means "any pool" in triggers.** Leaving the pool ID parameter blank in a trigger condition catches all pools. This is useful for global callbacks but can hide logic if misused.

- **Use `Pool Exists` before operating on a pool.** If a pool might not exist yet (setup hasn't run, or it was destroyed), check `Pool Exists` first. Expressions silently return 0 and actions silently do nothing on nonexistent pools, which makes these bugs easy to miss.

- **Use `DiceCount` + `DiceResult` to iterate dice results.** `Repeat DiceRoll.DiceCount("combat") times` → `DiceRoll.DiceResult("combat", loopindex)` is the standard Count+Index pattern for reading each die without hard-coding the pool size.
