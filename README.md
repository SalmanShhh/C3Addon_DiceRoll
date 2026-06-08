<img src="./src/icon.svg" width="100" /><br>
# DiceRoll
<i>Dice pool engine supporting named pools of mixed-face dice, per-face weighting, target-value hit tracking, escalating or cumulative threshold evaluation, and hard/soft pity systems. Exposes live probability expressions (hit chance, exact/at-least distributions, pity-adjusted rates), selective rerolls (misses, hits, single die).</i> <br>
### Version 1.1.0.0

[<img src="https://placehold.co/200x50/4493f8/FFF?text=Download&font=montserrat" width="200"/>](https://github.com/SalmanShhh/C3Addon_DiceRoll/releases/download/salmanshh_diceroll-1.1.0.0.c3addon/salmanshh_diceroll-1.1.0.0.c3addon)
<br>
<sub> [See all releases](https://github.com/SalmanShhh/C3Addon_DiceRoll/releases) </sub> <br>

#### What's New in 1.1.0.0
- **Added:** Blank Pool ID now resolves to the active pool across every action and expression, not just expressions.
- **Changed:** Reworked ACE names and display text to match Construct 3 conventions (removed redundant category prefixes). Combined Roll/Roll Active into Roll; Reroll Misses/Hits/Die into a single Reroll action with a mode dropdown; Reset Die Weights/Reset All Weights into Reset Weights (-1 = all dice); and Enable/Disable Pity plus the two pity setters into a single Configure Pity action. Removed the placeholder sample ACEs.
- **Fixed:** Reroll Hits now re-evaluates the threshold and fires its triggers like Reroll Misses. Guarded the soft-pity boost against a divide-by-zero when the hard cap equals the soft start, and corrected DiceResult so a forced face value of 0 is no longer reported as a miss-read. Replaced leftover [FateCast] log prefixes with [DiceRoll].

<sub>[View full changelog](#changelog)</sub>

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
| Configure Pity | Enable or disable pity and set the hard/soft thresholds in one step. Soft start should be less than the hard cap. | Pool ID             *(string)* <br>Enabled             *(boolean)* <br>Hard Pity Cap             *(number)* <br>Soft Pity Start             *(number)* <br> |
| Add Die | Append one die to a pool. The new die starts with uniform weights. | Pool ID             *(string)* <br>Faces Per Die             *(number)* <br> |
| Clear All Pools | Destroy every pool and reset the shared threshold tier back to 0. |  |
| Create Pool | Create a new pool of identical dice that roll together and share a target value. | Pool ID             *(string)* <br>Dice Count             *(number)* <br>Faces Per Die             *(number)* <br>Target Value             *(number)* <br> |
| Create Pool (from JSON) | Create a pool from a JSON definition. Supports mixed-face dice and per-pool pity settings. The JSON must include an "id". | JSON             *(string)* <br> |
| Destroy Pool | Remove a pool and all of its state. Safe to call on a pool that does not exist. | Pool ID             *(string)* <br> |
| Remove Die | Remove a die from a pool by index, together with its weights. | Pool ID             *(string)* <br>Die Index             *(number)* <br> |
| Set Active Pool | Designate the default pool. Actions and expressions with a blank pool ID then target this pool. | Pool ID             *(string)* <br> |
| Resize Pool | Replace a pool's dice with a fresh set of identical dice. Resets all weights to uniform. | Pool ID             *(string)* <br>Dice Count             *(number)* <br>Faces Per Die             *(number)* <br> |
| Set Target Value | Change which face value counts as a hit. Probability expressions update immediately. | Pool ID             *(string)* <br>Target Value             *(number)* <br> |
| Force Die Result | Set a die to a fixed value without rolling. Useful for tutorials and scripted sequences. Does not re-evaluate the threshold. | Pool ID             *(string)* <br>Die Index             *(number)* <br>Value             *(number)* <br> |
| Reroll | Reroll part of the last roll: only the misses, only the hits, or a single die by index. | Pool ID             *(string)* <br>What To Reroll             *(combo)* <br>Die Index             *(number)* <br> |
| Roll | Roll every die in a pool, then evaluate the threshold and fire triggers. Leave the pool ID blank to roll the active pool. | Pool ID             *(string)* <br> |
| Advance Threshold | Move to the next tier in escalating-tier mode, raising the bar a roll must clear. Has no effect in cumulative-multiples mode. |  |
| Set Threshold Base | Change the base value for threshold calculations (the per-tier step in escalating mode, or the divisor in cumulative mode). | Base Value             *(number)* <br> |
| Reset Weights | Reset a die to uniform weights (all 1.0). Use a die index of -1 to reset every die in the pool. | Pool ID             *(string)* <br>Die Index             *(number)* <br> |
| Set Die Weight | Bias a single face on a single die. Weight 1.0 is normal, 2.0 is twice as likely, 0.5 is half as likely. | Pool ID             *(string)* <br>Die Index             *(number)* <br>Face Value             *(number)* <br>Weight             *(number)* <br> |
| Set Die Weights (from JSON) | Set every face weight of a die at once from a JSON object whose keys are face values and values are weights. | Pool ID             *(string)* <br>Die Index             *(number)* <br>JSON             *(string)* <br> |


---
## Conditions
| Condition | Description | Params
| --- | --- | --- |
| On die rerolled | Triggered after a single die is rerolled. Leave the pool ID blank to match any pool. | Pool ID *(string)* <br> |
| On hard pity activated | Triggered when hard pity forces a guaranteed hit on this roll. Leave the pool ID blank to match any pool. | Pool ID *(string)* <br> |
| On roll completed | Triggered after a pool finishes a roll or a misses/hits reroll. Leave the pool ID blank to match any pool. | Pool ID *(string)* <br> |
| On soft pity entered | Triggered the first roll on which the soft pity boost becomes active for a pool. Leave the pool ID blank to match any pool. | Pool ID *(string)* <br> |
| On target hit | Triggered when a roll lands at least one die on the target value. Leave the pool ID blank to match any pool. | Pool ID *(string)* <br> |
| On threshold failed | Triggered when a roll's qualifying total falls short of the current threshold. Leave the pool ID blank to match any pool. | Pool ID *(string)* <br> |
| On threshold met | Triggered when a roll's qualifying total reaches the current threshold. Leave the pool ID blank to match any pool. | Pool ID *(string)* <br> |
| Pool exists | True if a pool with the given ID has been created. Invert to test that it does not exist. | Pool ID *(string)* <br> |


---
## Expressions
| Expression | Description | Return Type | Params
| --- | --- | --- | --- |
| AdjustedTargetProbability | Target hit probability (0-1) adjusted for the current pity state: 1.0 at the hard cap, boosted during soft pity, base rate otherwise. | number | Pool ID *(string)* <br> | 
| AtLeastHitProbability | Probability (0-1) of at least N dice hitting the target. Uniform pools only; mixed-face pools return 0. | number | Pool ID *(string)* <br>Count *(number)* <br> | 
| ExactHitProbability | Probability (0-1) of exactly N dice hitting the target. Uniform pools only; mixed-face pools return 0. | number | Pool ID *(string)* <br>Count *(number)* <br> | 
| TargetHitProbability | Live probability (0-1) of at least one die hitting the target, accounting for weights and any active soft pity boost. | number | Pool ID *(string)* <br> | 
| ConsecutiveMisses | Current number of consecutive rolls without a target hit (the pity counter). | number | Pool ID *(string)* <br> | 
| CurrentThreshold | The current threshold value a qualifying total must reach to pass. | number |  | 
| CurrentThresholdTier | The current threshold tier (escalating-tier mode). Starts at 0. | number |  | 
| DiceCount | Number of dice in a pool. Pair with a Repeat loop and DiceResult to read every die. | number | Pool ID *(string)* <br> | 
| DiceResult | Face value shown by a die in the last roll, by index. | number | Pool ID *(string)* <br>Die Index *(number)* <br> | 
| EnteredPoolId | The ID of the pool whose roll or reroll most recently fired a trigger. | string |  | 
| HardPityFired | 1 if hard pity forced a hit on the last roll, 0 otherwise. | number | Pool ID *(string)* <br> | 
| IsThresholdMet | 1 if the last roll met the threshold, 0 otherwise. | number | Pool ID *(string)* <br> | 
| QualifyingTotal | The value compared against the threshold (the sum of the hit dice). | number | Pool ID *(string)* <br> | 
| RollSum | Sum of all dice face values from the last roll (hits and misses). | number | Pool ID *(string)* <br> | 
| SoftPityActive | 1 if the soft pity boost was active on the last roll, 0 otherwise. | number | Pool ID *(string)* <br> | 
| TargetHitCount | How many dice showed the target value on the last roll. | number | Pool ID *(string)* <br> | 
| TargetHitSum | Sum of the face values of dice that hit the target on the last roll. | number | Pool ID *(string)* <br> | 
| DieWeight | The current weight of a specific face on a specific die. | number | Pool ID *(string)* <br>Die Index *(number)* <br>Face Value *(number)* <br> | 


---
## Changelog

**1.1.0.0**
- **Added:** Blank Pool ID now resolves to the active pool across every action and expression, not just expressions.
- **Changed:** Reworked ACE names and display text to match Construct 3 conventions (removed redundant category prefixes). Combined Roll/Roll Active into Roll; Reroll Misses/Hits/Die into a single Reroll action with a mode dropdown; Reset Die Weights/Reset All Weights into Reset Weights (-1 = all dice); and Enable/Disable Pity plus the two pity setters into a single Configure Pity action. Removed the placeholder sample ACEs.
- **Fixed:** Reroll Hits now re-evaluates the threshold and fires its triggers like Reroll Misses. Guarded the soft-pity boost against a divide-by-zero when the hard cap equals the soft start, and corrected DiceResult so a forced face value of 0 is no longer reported as a miss-read. Replaced leftover [FateCast] log prefixes with [DiceRoll].

**1.0.0.4**

**1.0.0.3**

**1.0.0.2**

**1.0.0.1**

**1.0.0.0**

**0.0.0.0**
- **Added:** Initial release.
