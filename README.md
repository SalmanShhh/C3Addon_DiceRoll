<img src="./src/icon.svg" width="100" /><br>
# DiceRoll
<i>Roll groups of dice, count hits, set goals to reach, load dice with weights, and protect players from bad luck with pity. Uses your Advanced Random object automatically, so a seed gives the same rolls every time.</i> <br>
### Version 1.2.0.0

[<img src="https://placehold.co/200x50/4493f8/FFF?text=Download&font=montserrat" width="200"/>](https://github.com/SalmanShhh/C3Addon_DiceRoll/releases/download/salmanshh_diceroll-1.2.0.0.c3addon/salmanshh_diceroll-1.2.0.0.c3addon)
<br>
<sub> [See all releases](https://github.com/SalmanShhh/C3Addon_DiceRoll/releases) </sub> <br>

#### What's New in 1.2.0.0
- **Added:** - Works with Advanced Random automatically: its seed controls every roll.
- **Added:** - Dice as text, such as "4d6" or "2d6 + 1d20".
- **Added:** - New actions: Create pool, Set dice, Add dice, Set goal and Set hit chance.
- **Added:** - New conditions: On pity, Goal is reached and Pity was used.
- **Added:** - New expressions: HitChance, Goal, GoalLevel and CurrentPool.
- **Added:** - Set face weight can change every die at once (die -1).
- **Added:** - Pool names autocomplete.
- **Added:** - The debugger shows pools, the goal and the random source.
- **Added:** - Debug mode logs rolls that use a wrong pool name.
- **Added:** - Example project with five scenes: Unfair Dice, Dice Roller, Treasure, Rerolls and Loaded Die.
- **Changed:** - Plainer names and descriptions, such as Goal instead of Threshold.
- **Changed:** - Removed the old ACEs that the new ones replace, and the Default sides property.
- **Changed:** - HitChance replaces the four probability expressions.
- **Changed:** - On pity replaces the two pity triggers.
- **Changed:** - A blank pool name in a trigger means the pool that triggered it.
- **Changed:** - Shorter, rewritten guide in plain language.
- **Fixed:** - Exact odds for weighted dice, mixed dice and pity.
- **Fixed:** - Guaranteed hits only use dice that have the target face.
- **Fixed:** - Rolling inside a trigger no longer breaks the triggers after it.
- **Fixed:** - The goal is kept in savegames.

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
| Images | Description | Download |
| --- | --- | --- |
| <img src="./examples/Unfair Dice Example 2 Dice Roller.png" width="100" /><img src="./examples/Unfair Dice Example 3 Treasure.png" width="100" /><img src="./examples/Unfair Dice Example 4 Rerolls.png" width="100" /><img src="./examples/Unfair Dice Example 5 Loaded Die.png" width="100" /><img src="./examples/Unfair Dice Example.png" width="100" /> | Unfair Dice Example | [<img src="https://placehold.co/120x30/4493f8/FFF?text=Download&font=montserrat" width="120"/>](https://github.com/SalmanShhh/C3Addon_DiceRoll/raw/refs/heads/main/examples/Unfair%20Dice%20Example.c3p) |

---
## Properties
| Property Name | Description | Type |
| --- | --- | --- |
| Default target value | The face that counts as a hit when a script creates a pool without giving a target value | integer |
| Goal type | How the hit dice in a roll are compared with the goal | combo |
| Goal | The total that hit dice must add up to. 'Raise goal' adds this amount again. | integer |
| Pity guarantee after | Number of misses in a row before a hit is guaranteed, for new pools with pity on | integer |
| Pity boost after | Number of misses in a row before hits start to become more likely, for new pools with pity on | integer |
| Debug mode | Log rolls and problems, such as a wrong pool name, to the browser console | check |


---
## Actions
| Action | Description | Params
| --- | --- | --- |
| Set pity | Protect players from bad luck by helping them after several rolls in a row with no hit. | Pool             *(string)* <br>Enabled             *(boolean)* <br>Guarantee after             *(number)* <br>Boost after             *(number)* <br> |
| Add dice | Add more dice to a pool. The dice already in it are not changed. | Pool             *(string)* <br>Dice             *(string)* <br> |
| Delete all pools | Delete every pool and put the goal back to its first level. |  |
| Create pool | Create a group of dice that are rolled together. | Name             *(string)* <br>Dice             *(string)* <br>Target value             *(number)* <br> |
| Delete pool | Delete a pool. Does nothing if it does not exist. | Pool             *(string)* <br> |
| Remove die | Remove one die from a pool. | Pool             *(string)* <br>Die             *(number)* <br> |
| Set dice | Replace all the dice in a pool. The new dice have even weights. | Pool             *(string)* <br>Dice             *(string)* <br> |
| Set target value | Change which face counts as a hit. | Pool             *(string)* <br>Target value             *(number)* <br> |
| Set hit chance | Set how likely each die is to show the target value. The other faces share the rest. Dice added later start with even odds. | Pool             *(string)* <br>Die             *(number)* <br>Chance             *(number)* <br> |
| Set die result | Make a die show a face without rolling it. Useful for tutorials. Triggers 'On roll completed' but not the goal triggers. | Pool             *(string)* <br>Die             *(number)* <br>Value             *(number)* <br> |
| Reroll | Roll some of the dice again after a roll. Rerolling misses or hits checks the goal again. Rerolling one die only triggers 'On die rerolled'. | Pool             *(string)* <br>Reroll             *(combo)* <br>Die             *(number)* <br> |
| Roll | Roll all the dice in a pool. Uses the Advanced Random object if the project has one. | Pool             *(string)* <br> |
| Raise goal | Raise the goal by its starting amount, for example 6, then 12, then 18. Has no effect if the 'Goal type' property is 'Any multiple'. |  |
| Set goal | Set the total that hit dice must add up to, and go back to level 1. The goal is shared by all pools. | Goal             *(number)* <br> |
| Reset weights | Make every face equally likely again. | Pool             *(string)* <br>Die             *(number)* <br> |
| Set face weight | Make a face more or less likely to be rolled. | Pool             *(string)* <br>Die             *(number)* <br>Face             *(number)* <br>Weight             *(number)* <br> |


---
## Conditions
| Condition | Description | Params
| --- | --- | --- |
| On pity | Triggered when pity guarantees a hit, or when the boosted chance starts. | Pool *(string)* <br>Type *(combo)* <br> |
| Pity was used | True if pity helped the pool's last roll. | Pool *(string)* <br>Type *(combo)* <br> |
| Pool exists | True if there is a pool with this name. | Pool *(string)* <br> |
| On die rerolled | Triggered after 'Reroll' is used on one die. | Pool *(string)* <br> |
| On roll completed | Triggered after a pool is rolled, or after its misses or hits are rerolled. | Pool *(string)* <br> |
| On hit | Triggered after a roll where at least one die shows the target value. | Pool *(string)* <br> |
| Goal is reached | True if the pool's last roll reached the goal. | Pool *(string)* <br> |
| On goal missed | Triggered after a roll where the hit dice do not add up to the goal. | Pool *(string)* <br> |
| On goal reached | Triggered after a roll where the hit dice add up to the goal. | Pool *(string)* <br> |


---
## Expressions
| Expression | Description | Return Type | Params
| --- | --- | --- | --- |
| ConsecutiveMisses | Number of rolls in a row with no hit. | number | Pool *(string)* <br> | 
| CurrentPool | Name of the pool that triggered the event, or of the last pool rolled. | string |  | 
| HitChance | Chance from 0 to 1 that the next roll gets at least this many hits. Includes weights and pity. | number | Pool *(string)* <br>Hits *(number)* <br> | 
| DiceCount | Number of dice in the pool. | number | Pool *(string)* <br> | 
| DiceResult | The face a die is showing. | number | Pool *(string)* <br>Die *(number)* <br> | 
| RollSum | Total of all the dice in the last roll. | number | Pool *(string)* <br> | 
| TargetHitCount | Number of dice that hit in the last roll. | number | Pool *(string)* <br> | 
| TargetHitSum | Total of only the dice that hit in the last roll. This is what is compared with the goal. | number | Pool *(string)* <br> | 
| Goal | The total that hit dice must add up to. | number |  | 
| GoalLevel | How many times the goal has been raised, starting at 1. | number |  | 
| DieWeight | How likely a face is, where 1 is normal. | number | Pool *(string)* <br>Die *(number)* <br>Face *(number)* <br> | 


---
## Changelog

**1.2.0.0**
- **Added:** - Works with Advanced Random automatically: its seed controls every roll.
- **Added:** - Dice as text, such as "4d6" or "2d6 + 1d20".
- **Added:** - New actions: Create pool, Set dice, Add dice, Set goal and Set hit chance.
- **Added:** - New conditions: On pity, Goal is reached and Pity was used.
- **Added:** - New expressions: HitChance, Goal, GoalLevel and CurrentPool.
- **Added:** - Set face weight can change every die at once (die -1).
- **Added:** - Pool names autocomplete.
- **Added:** - The debugger shows pools, the goal and the random source.
- **Added:** - Debug mode logs rolls that use a wrong pool name.
- **Added:** - Example project with five scenes: Unfair Dice, Dice Roller, Treasure, Rerolls and Loaded Die.
- **Changed:** - Plainer names and descriptions, such as Goal instead of Threshold.
- **Changed:** - Removed the old ACEs that the new ones replace, and the Default sides property.
- **Changed:** - HitChance replaces the four probability expressions.
- **Changed:** - On pity replaces the two pity triggers.
- **Changed:** - A blank pool name in a trigger means the pool that triggered it.
- **Changed:** - Shorter, rewritten guide in plain language.
- **Fixed:** - Exact odds for weighted dice, mixed dice and pity.
- **Fixed:** - Guaranteed hits only use dice that have the target face.
- **Fixed:** - Rolling inside a trigger no longer breaks the triggers after it.
- **Fixed:** - The goal is kept in savegames.

**1.1.0.0**
- **Added:** Blank Pool ID uses the active pool in every action and expression.
- **Changed:** ACE names and display text follow Construct 3 conventions.
- **Changed:** Roll and Roll Active are now one Roll action.
- **Changed:** Reroll Misses, Hits and Die are now one Reroll action with a mode.
- **Changed:** Reset Die Weights and Reset All Weights are now one Reset Weights action (-1 = all dice).
- **Changed:** The four pity actions are now one Configure Pity action.
- **Changed:** Removed the placeholder sample ACEs.
- **Fixed:** Reroll Hits now checks the threshold and fires its triggers, like Reroll Misses.
- **Fixed:** No divide-by-zero when hard and soft pity start at the same number.
- **Fixed:** DiceResult is correct when a die is forced to 0.
- **Fixed:** Log messages start with [DiceRoll] instead of [FateCast].

**1.0.0.4**

**1.0.0.3**

**1.0.0.2**

**1.0.0.1**

**1.0.0.0**

**0.0.0.0**
- **Added:** Initial release.
