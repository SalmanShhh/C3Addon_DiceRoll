<img src="./src/icon.svg" width="100" /><br>
# DiceRoll
<i>Dice pool engine supporting named pools of mixed-face dice, per-face weighting, target-value hit tracking, escalating or cumulative threshold evaluation, and hard/soft pity systems. Exposes live probability expressions (hit chance, exact/at-least distributions, pity-adjusted rates), selective rerolls (misses, hits, single die), forced results for scripted sequences, and full save/load state persistence.</i> <br>
### Version 1.0.0.2

[<img src="https://placehold.co/200x50/4493f8/FFF?text=Download&font=montserrat" width="200"/>](https://github.com/SalmanShhh/C3Addon_DiceRoll/releases/download/salmanshh_diceroll-1.0.0.2.c3addon/salmanshh_diceroll-1.0.0.2.c3addon)
<br>
<sub> [See all releases](https://github.com/SalmanShhh/C3Addon_DiceRoll/releases) </sub> <br>

---
<b><u>Author:</u></b> SalmanShh <br>
<sub>Made using [CAW](https://marketplace.visualstudio.com/items?itemName=skymen.caw) </sub><br>

## Table of Contents
- [Usage](#usage)
- [Examples Files](#examples-files)
- [Properties](#properties)
- [Actions](#actions)
- [Conditions](#conditions)
- [Expressions](#expressions)
---
## Usage
To build the addon, run the following commands:

```
npm i
npm run build
```

To run the dev server, run

```
npm i
npm run dev
```

## Examples Files

---
## Properties
| Property Name | Description | Type |
| --- | --- | --- |
| Default Die Faces | Face count used when creating pools without specifying per-die faces | integer |
| Default Target Value | Target face value applied to newly created pools | integer |
| Threshold Mode | How the threshold system evaluates a roll | combo |
| Threshold Base | Base value for threshold calculations | integer |
| Default Hard Pity Cap | Consecutive misses at which hard pity guarantees a hit | integer |
| Default Soft Pity Start | Consecutive misses at which soft pity probability boost begins | integer |
| Debug Mode | Logs roll results and pity state to console | check |


---
## Actions
| Action | Description | Params
| --- | --- | --- |
| Pity: Disable Pity | Deactivates the pity system for a pool | Pool ID             *(string)* <br> |
| Pity: Enable Pity | Activates the pity system for a pool | Pool ID             *(string)* <br> |
| Pity: Set Hard Pity Cap | Sets the consecutive miss threshold for hard pity guarantee | Pool ID             *(string)* <br>Hard Pity Cap             *(number)* <br> |
| Pity: Set Soft Pity Start | Sets the consecutive miss threshold for soft pity boost | Pool ID             *(string)* <br>Soft Pity Start             *(number)* <br> |
| Setup: Add Die To Pool | Adds one die to the pool | Pool ID             *(string)* <br>Faces Per Die             *(number)* <br> |
| Setup: Clear All Pools | Destroys every registered pool |  |
| Setup: Create Pool | Creates a new pool with identical dice | Pool ID             *(string)* <br>Dice Count             *(number)* <br>Faces Per Die             *(number)* <br>Target Value             *(number)* <br> |
| Setup: Create Pool From JSON | Creates a pool from a JSON definition | JSON             *(string)* <br> |
| Setup: Destroy Pool | Removes a pool and all its state | Pool ID             *(string)* <br> |
| Setup: Remove Die From Pool | Removes a die from the pool by index | Pool ID             *(string)* <br>Die Index             *(number)* <br> |
| Setup: Set Active Pool | Designates a pool as the active pool for trigger expressions | Pool ID             *(string)* <br> |
| Setup: Set Pool Die Count | Resizes the pool to a specific die count and face count | Pool ID             *(string)* <br>Dice Count             *(number)* <br>Faces Per Die             *(number)* <br> |
| Setup: Set Target Value | Changes the target face value for a pool | Pool ID             *(string)* <br>Target Value             *(number)* <br> |
| Combat: Force Roll Result | Sets a die to a fixed value without rolling | Pool ID             *(string)* <br>Die Index             *(number)* <br>Value             *(number)* <br> |
| Combat: Reroll Die | Rerolls a single die without re-evaluating threshold | Pool ID             *(string)* <br>Die Index             *(number)* <br> |
| Combat: Reroll Hits | Rerolls every die that showed the target value | Pool ID             *(string)* <br> |
| Combat: Reroll Misses | Rerolls every die that didn't show the target value | Pool ID             *(string)* <br> |
| Combat: Roll | Rolls all dice in the pool and evaluates threshold | Pool ID             *(string)* <br> |
| Combat: Roll Active | Rolls the pool set by Set Active Pool |  |
| Threshold: Advance Threshold | Increases the threshold tier (escalating mode) |  |
| Threshold: Set Threshold Base | Changes the base value for threshold calculations | Base Value             *(number)* <br> |
| Setup: Reset All Weights | Resets all dice in a pool to uniform weights | Pool ID             *(string)* <br> |
| Setup: Reset Die Weights | Resets a die to uniform weights (all 1.0) | Pool ID             *(string)* <br>Die Index             *(number)* <br> |
| Setup: Set Die Weight | Sets the weight for a specific die face | Pool ID             *(string)* <br>Die Index             *(number)* <br>Face Value             *(number)* <br>Weight             *(number)* <br> |
| Setup: Set Die Weights From JSON | Sets all face weights for a die from JSON object | Pool ID             *(string)* <br>Die Index             *(number)* <br>JSON             *(string)* <br> |
| Sample Action | This is a sample action | Param1             *(string)* <br> |


---
## Conditions
| Condition | Description | Params
| --- | --- | --- |
| On Die Rerolled | Triggered after a single die is rerolled | Pool ID *(string)* <br> |
| On Pity Activated | Triggered when hard pity forces a guaranteed hit | Pool ID *(string)* <br> |
| On Roll Completed | Triggered when a pool finishes rolling | Pool ID *(string)* <br> |
| On Soft Pity Entered | Triggered when soft pity boost activates | Pool ID *(string)* <br> |
| On Target Hit | Triggered when a roll results in at least one target hit | Pool ID *(string)* <br> |
| On Threshold Failed | Triggered when a roll fails to meet the threshold | Pool ID *(string)* <br> |
| On Threshold Met | Triggered when a roll meets the current threshold | Pool ID *(string)* <br> |
| Pool Exists | True if a pool with the given ID has been created | Pool ID *(string)* <br> |
| Sample Condition | This is a sample condition |  |


---
## Expressions
| Expression | Description | Return Type | Params
| --- | --- | --- | --- |
| AdjustedTargetProbability | Target hit probability adjusted for current pity state (0-1) | number | Pool ID *(string)* <br> | 
| AtLeastHitProbability | Probability of at least N dice showing the target value (0-1) | number | Pool ID *(string)* <br>Count *(number)* <br> | 
| ExactHitProbability | Probability of exactly N dice showing the target value (0-1) | number | Pool ID *(string)* <br>Count *(number)* <br> | 
| TargetHitProbability | Probability of at least one die showing the target value (0-1) | number | Pool ID *(string)* <br> | 
| ConsecutiveMisses | Number of consecutive rolls without a target hit | number | Pool ID *(string)* <br> | 
| CurrentThreshold | The current threshold value | number |  | 
| CurrentThresholdTier | The current threshold tier | number |  | 
| DiceCount | Returns the number of dice in the specified pool. Use with a Repeat loop and DiceResult to iterate all results. | number | Pool ID *(string)* <br> | 
| DiceResult | Face value of a die by index | number | Pool ID *(string)* <br>Die Index *(number)* <br> | 
| EnteredPoolId | The ID of the pool that last fired a trigger | string |  | 
| HardPityFired | 1 if hard pity fired on the last roll, 0 otherwise | number | Pool ID *(string)* <br> | 
| IsThresholdMet | 1 if threshold was met on last roll, 0 otherwise | number | Pool ID *(string)* <br> | 
| QualifyingTotal | Sum of qualifying dice (same as target hit sum) | number | Pool ID *(string)* <br> | 
| RollSum | Sum of all dice in the last roll | number | Pool ID *(string)* <br> | 
| SoftPityActive | 1 if soft pity was active on the last roll, 0 otherwise | number | Pool ID *(string)* <br> | 
| TargetHitCount | Number of dice that showed the target value | number | Pool ID *(string)* <br> | 
| TargetHitSum | Sum of face values of dice that showed the target value | number | Pool ID *(string)* <br> | 
| DieWeight | Weight value for a specific die face | number | Pool ID *(string)* <br>Die Index *(number)* <br>Face Value *(number)* <br> | 
| SampleExpression | This is a sample expression | string |  | 


---
## Changelog

**1.0.0.2**

**1.0.0.1**

**1.0.0.0**

**0.0.0.0**
- **Added:** Initial release.
