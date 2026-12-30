# DiceRoll Guide

DiceRoll rolls groups of dice for you. It counts hits, checks whether a roll reached a goal, tells you the odds, and can protect players from long runs of bad luck. It has no visuals: you show the dice however you like, using its triggers and expressions.

## Table of Contents

1. [Quick start](#1-quick-start)
2. [Words used in this guide](#2-words-used-in-this-guide)
3. [Properties](#3-properties)
4. [Pools](#4-pools)
5. [Rolling](#5-rolling)
6. [Chance](#6-chance)
7. [Goal](#7-goal)
8. [Pity](#8-pity)
9. [Weights](#9-weights)
10. [Advanced Random](#10-advanced-random)
11. [All actions, conditions and expressions](#11-all-actions-conditions-and-expressions)
12. [Game examples](#12-game-examples)
13. [Scripting](#13-scripting)
14. [Tips](#14-tips)

---

## 1. Quick start

```
Event: System -> On start of layout
  Action: DiceRoll -> Create pool "attack" with dice "4d6", hits on 6

Event: Keyboard -> On Space pressed
  Action: DiceRoll -> Roll pool ""

Event: DiceRoll -> On pool "" roll completed
  Action: Text -> Set text to "Total: " & DiceRoll.RollSum("") & "  Hits: " & DiceRoll.TargetHitCount("")
```

With one pool you can leave the pool name blank everywhere after creating it.

---

## 2. Words used in this guide

| Word | Meaning |
|---|---|
| **Pool** | A named group of dice that are rolled together. |
| **Target value** | The face that counts as a hit, for example 6. |
| **Hit** | A die showing the target value. |
| **Miss** | A roll with no hits. (For *Reroll*, a die that did not hit.) |
| **Goal** | The total that the hit dice must add up to. Shared by all pools. |
| **Weight** | How likely a face is. 1 is normal, 2 is twice as likely, 0 is never. |
| **Pity** | Help for unlucky players: hits become more likely, then guaranteed, after several misses in a row. |

---

## 3. Properties

| Property | Default | Description |
|---|---|---|
| Default target value | 6 | Target value used when a script creates a pool without one. |
| Goal type | Reach the goal | **Reach the goal**: hit dice must add up to the goal or more. **Any multiple**: they must add up to exactly 1, 2, 3... times the goal. |
| Goal | 6 | The total that hit dice must add up to. |
| Pity guarantee after | 10 | Misses in a row before a guaranteed hit, for new pools. *Set pity* changes it for one pool. |
| Pity boost after | 7 | Misses in a row before hits become more likely, for new pools. |
| Debug mode | Off | Logs rolls, and mistakes such as rolling a pool that does not exist, to the browser console. |

---

## 4. Pools

**Create pool** takes the dice as text:

| Text | Dice |
|---|---|
| `"4d6"` | Four six-sided dice |
| `"d20"` | One twenty-sided die |
| `"2d6 + 1d20"` | Two six-sided dice and one twenty-sided die |
| `"d%"` | One hundred-sided die |
| `DiceCount & "d6"` | As many six-sided dice as the variable `DiceCount` |

Only dice are allowed. `"2d6+3"` is not valid; add the 3 yourself with `DiceRoll.RollSum("") + 3`. Text that can't be read changes nothing and shows a warning in the browser console.

```
Event: Player picks up "Extra die"
  Action: DiceRoll -> Add "1d6" to pool "attack"

Event: Player levels up
  Action: DiceRoll -> Set pool "attack" dice to "3d8"

Event: Player is cursed
  Action: DiceRoll -> Remove die 0 from pool "attack"
```

### Leaving the pool blank

A blank pool name means:

- **Inside a DiceRoll trigger**: the pool that triggered it.
- **Anywhere else**: the last pool rolled, or the first pool created if nothing has been rolled yet.
- **In the trigger itself** (*On pool "" ...*): any pool.

`DiceRoll.CurrentPool` gives the name.

---

## 5. Rolling

**Roll** rolls every die and runs the triggers straight away, in this order: *On roll completed*, *On goal reached* or *On goal missed*, *On hit*, *On pity*.

Read every die with a loop. The first die is number 0:

```
Event: DiceRoll -> On pool "attack" roll completed
  Sub-event: System -> Repeat DiceRoll.DiceCount("") times
    Action: Text -> Append DiceRoll.DiceResult("", loopindex) & " "
```

**Reroll** rolls some of the dice again:

| Reroll | Triggers |
|---|---|
| Dice that missed | *On roll completed*, then *On goal reached* or *On goal missed* |
| Dice that hit | The same |
| One die | *On die rerolled* only. *Goal is reached* is still updated. |

Rerolls do not use pity or change the number of misses in a row.

**Set die result** makes a die show a face without rolling, for tutorials and scripted scenes. It triggers *On roll completed*, but not the goal triggers.

---

## 6. Chance

`DiceRoll.HitChance(pool, hits)` is the chance, from 0 to 1, that the next roll gets **at least** that many hits. It is exact for mixed dice, weights and pity.

```
At least one hit:  round(DiceRoll.HitChance("attack", 1) * 100) & "%"
At least 3 hits:   DiceRoll.HitChance("attack", 3)
Exactly 2 hits:    DiceRoll.HitChance("attack", 2) - DiceRoll.HitChance("attack", 3)
```

### Choosing the odds yourself

*Set hit chance* sets how likely each die is to hit, without working out weights:

```
Action: DiceRoll -> Set pool "attack" die -1 hit chance to 0.2     // every die hits 20% of the time
```

The other faces share the remaining 80%. Dice you add later start with even odds, so set the chance again after *Add dice* or *Set dice*. *Reset weights* makes the dice fair again. See [Unfair dice](#unfair-dice-inspired-by-unfair-flips) for a full game built on this.

---

## 7. Goal

After each roll, the hit dice are added up and compared with the goal. Three sixes with a target value of 6 add up to 18.

```
Event: System -> On start of layout
  Action: DiceRoll -> Set goal to 6

Event: DiceRoll -> On pool "" goal reached
  Action: DiceRoll -> Raise goal to the next level     // 6, then 12, then 18...
  Action: Text -> Set text to "Level " & DiceRoll.GoalLevel & ": reach " & DiceRoll.Goal

Event: DiceRoll -> On pool "" goal missed
  Action: Text -> Set text to "Try again!"
```

*Set goal* always goes back to level 1. Use the *Goal is reached* condition to check the last roll at any time.

---

## 8. Pity

```
Event: System -> On start of layout
  Action: DiceRoll -> Create pool "banner" with dice "1d100", hits on 1
  Action: DiceRoll -> Set pool "banner" pity to True (guarantee after 90 misses, boost after 74 misses)

Event: DiceRoll -> On pool "banner" pity (Guaranteed hit)
  Action: Sprite -> Set animation to "GoldenFlash"

Event: System -> Every tick
  Action: Text -> Set text to DiceRoll.ConsecutiveMisses("banner") & "/90  " & round(DiceRoll.HitChance("banner", 1) * 100) & "%"
```

- **Boost after**: from this many misses, hits get more likely with each further miss.
- **Guarantee after**: at this many misses, the next roll has one die forced to the target value. Only a die with enough sides is used, so a d6 is never forced to show 10.
- Any hit puts the number of misses back to 0. It is kept in savegames.
- Turning pity off keeps counting misses but does nothing with them.
- *Pity was used* checks whether pity helped the last roll.

---

## 9. Weights

```
Event: Player equips "Lucky die"
  Action: DiceRoll -> Set pool "attack" die 0 face 6 weight to 3     // three times as likely

Event: Player drinks "Luck potion"
  Action: DiceRoll -> Set pool "attack" die -1 face 6 weight to 2    // -1 means every die

Event: Effects wear off
  Action: DiceRoll -> Reset pool "attack" die -1 weights
```

Weights are kept until you reset them or use *Set dice*. `HitChance` includes them.

---

## 10. Advanced Random

**Add the Advanced Random object to your project and DiceRoll uses it. There is nothing to set up.** It works whatever the object is called, and whether or not it is set to replace the system random.

This means the seed controls your dice. The same seed, followed by the same rolls in the same order, gives the same results:

```
Event: New run
  Action: AdvancedRandom -> Set seed to RunSeed
  Action: DiceRoll -> Create pool "attack" with dice "4d6", hits on 6
```

| You want | Set the seed to |
|---|---|
| A run players can share or replay | A code typed by the player |
| A daily challenge | Today's date as text |
| The same fight on every retry | The name of the fight, when it starts |
| The same dice for two online players | A code sent by the host when the match starts |

Things to know:

- DiceRoll shares Advanced Random's sequence with the rest of your project. If other events also take random numbers from it, those must happen in the same order too.
- Setting the seed starts the sequence again. Setting it before every roll gives the same roll every time.
- Without Advanced Random, DiceRoll uses Construct's own random numbers.
- When previewing with the debugger, select DiceRoll to see its **Random source**.

---

## 11. All actions, conditions and expressions

### Actions

| Action | Description |
|---|---|
| **Pools** | |
| Create pool | Create a group of dice. An existing pool with the same name is replaced. |
| Set dice | Replace all the dice in a pool. |
| Add dice | Add more dice to a pool. |
| Remove die | Remove one die. |
| Set target value | Change which face counts as a hit. |
| Delete pool | Delete a pool. |
| Delete all pools | Delete every pool and put the goal back to its first level. |
| **Rolling** | |
| Roll | Roll all the dice in a pool. |
| Reroll | Roll the misses, the hits, or one die again. |
| Set die result | Make a die show a face without rolling. |
| **Goal** | |
| Set goal | Set the goal and go back to level 1. |
| Raise goal | Raise the goal by its starting amount. |
| **Pity** | |
| Set pity | Turn pity on or off for a pool and choose when it helps. |
| **Chance** | |
| Set hit chance | Set how likely each die is to hit, from 0 to 1. |
| **Weights** | |
| Set face weight | Make a face more or less likely. |
| Reset weights | Make every face equally likely again. |

### Conditions

| Condition | Description |
|---|---|
| On roll completed | After a roll, or after rerolling misses or hits. |
| On hit | After a roll with at least one hit. |
| On die rerolled | After rerolling one die. |
| On goal reached | The hit dice added up to the goal. |
| On goal missed | They did not. |
| On pity | Pity guaranteed a hit, or the boosted chance started. |
| Goal is reached | The last roll reached the goal. |
| Pity was used | Pity helped the last roll. |
| Pool exists | There is a pool with this name. |

### Expressions

| Expression | Description |
|---|---|
| RollSum(pool) | Total of all the dice. |
| TargetHitCount(pool) | Number of hits. |
| TargetHitSum(pool) | Total of only the hits. This is compared with the goal. |
| DiceResult(pool, die) | The face a die is showing. |
| DiceCount(pool) | Number of dice. |
| HitChance(pool, hits) | Chance from 0 to 1 of at least this many hits. |
| ConsecutiveMisses(pool) | Rolls in a row with no hit. |
| Goal | The current goal. |
| GoalLevel | The current goal level, starting at 1. |
| DieWeight(pool, die, face) | The weight of a face. |
| CurrentPool | Name of the pool that triggered the event, or of the last pool rolled. |

---

## 12. Game examples

### The example projects

`examples/Unfair Dice Example.c3p` has five small scenes, with tabs along the top to switch between them. Install DiceRoll first, then open the file in Construct and press Preview. Each scene has its own event sheet with comments that explain every step.

`examples/3D Dice Example.c3p` drops five 3D dice onto a walled table. They bounce, the Physics behavior knocks them into the walls and each other, then they land flat and show what DiceRoll rolled. It has only ten events. To use more or fewer dice, copy or delete a Die in the layout.

| Scene | What it shows | Good for |
|---|---|---|
| Unfair Dice | *Set goal*, *Raise goal*, *Set hit chance*, *Add dice*, `HitChance`, and pity you build yourself | Incremental games, combos |
| Dice Roller | Dice written as text, `RollSum`, and repeating the same rolls with an Advanced Random seed | Tabletop and role-playing games, daily challenges |
| Treasure | *Set pity*, *On pity*, *On hit*, `ConsecutiveMisses` | Rare drops, loot boxes, card packs |
| Rerolls | *Reroll* the misses or one die, *On die rerolled*, `TargetHitCount` | Push-your-luck and board games |
| Loaded Die | *Set face weight*, *Reset weights*, `DieWeight` | Cursed or upgraded dice, uneven loot |

The tabs and the dice drawing are in one sheet, *Shared events*, that every scene includes. Pools are kept when the layout changes, so the Unfair Dice game continues when the player comes back to it. To start over instead, create the pool again.

### Unfair dice (inspired by Unfair Flips)

Roll sixes to build a combo. Each combo needs one more six than the last: 6, then 12, then 18. Miss once and the combo is gone. The odds start out against the player, who spends coins on more dice and better luck to push the combo higher. There is no last combo: the aim is to beat your record.

The goal does the combo for you. *Raise goal* adds 6 each time, and `DiceRoll.GoalLevel - 1` is the combo.

A finished version is the first scene of the Unfair Dice example. The numbers at the top of its event sheet set the starting luck, pity and die price, and its comments explain every step. It also draws the dice; the steps below cover the game rules.

**Variables** (all global numbers)

| Variable | Start | Use |
|---|---|---|
| Coins | 0 | Money for upgrades |
| Luck | 0.2 | Chance of a six on each die. 0.2 is 20%; a fair die is about 17%. |
| LuckCost | 10 | Price of the next luck upgrade |
| Fails | 0 | Rolls failed in a row, used for pity |
| PityStep | 0.02 | Extra chance for each fail. 0 turns pity off. |
| Best | 0 | The highest combo so far |

**Setup**

```
Event: System -> On start of layout
  Action: DiceRoll -> Create pool "dice" with dice "1d6", hits on 6
  Action: DiceRoll -> Set goal to 6
  Action: Functions -> Call UpdateOdds
```

**The odds, all in one place.** Call this whenever something changes. It is also needed after adding a die, because new dice start with even odds.

```
Function: UpdateOdds
  Action: DiceRoll -> Set pool "dice" die -1 hit chance to min(Luck + Fails * PityStep, 0.9)
  Action: ComboText -> Set text to "Combo: " & (DiceRoll.GoalLevel - 1)
  Action: GoalText -> Set text to "Reach " & DiceRoll.Goal
  Action: ChanceText -> Set text to round(DiceRoll.HitChance("dice", DiceRoll.GoalLevel) * 100) & "%"
```

**Rolling**

```
Event: RollButton -> On clicked
  Action: DiceRoll -> Roll pool "dice"

Event: DiceRoll -> On pool "dice" goal reached
  Action: System -> Add DiceRoll.Goal to Coins        // bigger combos pay more
  Action: DiceRoll -> Raise goal to the next level    // 6, then 12, then 18...
  Action: System -> Set Fails to 0
  Action: Functions -> Call UpdateOdds
  Sub-event: DiceRoll.GoalLevel - 1 > Best            // a new record
    Action: System -> Set Best to DiceRoll.GoalLevel - 1
    Action: MessageText -> Set text to "New record! Combo " & Best

Event: DiceRoll -> On pool "dice" goal missed
  Action: DiceRoll -> Set goal to 6                   // the combo is lost
  Action: System -> Add 1 to Fails
  Action: Functions -> Call UpdateOdds
```

**Upgrades**

```
Event: BuyDieButton -> On clicked
  Condition: Coins >= DiceRoll.DiceCount("dice") * 10
  Action: System -> Subtract DiceRoll.DiceCount("dice") * 10 from Coins
  Action: DiceRoll -> Add "1d6" to pool "dice"
  Action: Functions -> Call UpdateOdds

Event: BuyLuckButton -> On clicked
  Condition: Coins >= LuckCost
  Condition: Luck < 0.6
  Action: System -> Subtract LuckCost from Coins
  Action: System -> Add 10 to LuckCost
  Action: System -> Add 0.02 to Luck
  Action: Functions -> Call UpdateOdds
```

**Changing how it feels**

| To make it | Change |
|---|---|
| More unfair | Lower the starting `Luck` |
| Kinder after bad luck | Raise `PityStep` |
| Faster or slower | Change the prices. With these numbers, a combo of 10 takes about 300 rolls. |
| Softer when you miss | Leave out *Set goal to 6*, so the player keeps the combo and tries again |

**Good to know**

- Each six counts once, so a combo of 2 needs at least two dice. The chance shows 0% until the player buys one.
- `HitChance("dice", DiceRoll.GoalLevel)` is the chance of reaching the goal here because the goal and the target value are both 6.
- This example makes its own pity instead of using *Set pity*. *Set pity* counts rolls with no six at all, while here a roll with one six can still miss the goal.
- Keep the **Goal type** property on *Reach the goal*.
- `Best` lasts until the game is closed. To keep it for next time, save it with the Local Storage object.
- Add an Advanced Random object and set its seed to let players share or replay a run.

### Push your luck

```
Event: System -> On start of layout
  Action: DiceRoll -> Create pool "farkle" with dice "6d6", hits on 6

Event: RollButton -> On clicked
  Action: DiceRoll -> Roll pool "farkle"

Event: RerollButton -> On clicked
  Action: DiceRoll -> Reroll Dice that missed in pool "farkle"

Event: DiceRoll -> On pool "farkle" roll completed
  Action: PointsText -> Set text to "Points: " & DiceRoll.TargetHitSum("")

Event: BankButton -> On clicked
  Action: System -> Add DiceRoll.TargetHitSum("farkle") to Score
```

### Roguelite with a rising goal

```
Event: Run starts
  Action: DiceRoll -> Create pool "score" with dice "2d6", hits on 6
  Action: DiceRoll -> Set goal to 6

Event: DiceRoll -> On pool "score" goal reached
  Action: DiceRoll -> Raise goal to the next level

Event: DiceRoll -> On pool "score" goal missed
  Action: System -> Restart layout

Event: Player picks up "Extra die"
  Action: DiceRoll -> Add "1d6" to pool "score"
```

### Attack and defence

```
Event: Fight starts
  Action: DiceRoll -> Create pool "attack" with dice "3d6", hits on 5
  Action: DiceRoll -> Create pool "defence" with dice "2d6", hits on 4

Event: FightButton -> On clicked
  Action: DiceRoll -> Roll pool "attack"
  Action: DiceRoll -> Roll pool "defence"
  Action: Enemy -> Subtract max(0, DiceRoll.TargetHitCount("attack") - DiceRoll.TargetHitCount("defence")) from Health
```

### Cursed die

```
Event: Player equips "Cursed die"
  Action: DiceRoll -> Add "1d6" to pool "attack"
  Action: DiceRoll -> Set pool "attack" die DiceRoll.DiceCount("attack") - 1 face 1 weight to 4
```

### More ideas

**Roguelikes and roguelites** benefit from a rising goal that require the player to continuously upgrade pool size or improve weights. Relics add dice or modify target values; the rising goal creates natural difficulty scaling without hard-coded level gates.

**Turn-based RPGs** use pools as skill checks. Each character ability has a pool matched to their stats. The goal determines critical success vs. ordinary success. Weights can represent cursed or enchanted equipment affecting roll distributions.

**Idle games** roll bonus production pools every tick. Pity ensures players don't go too long without rewards, smoothing perceived progression. The boosted chance creates anticipation ("almost guaranteed!") that keeps players engaged.

**Gacha games** use pity to balance fairness. DiceRoll removes manual pity implementation; miss counters persist across sessions and trigger displays update in real time.

**Deck builders** can model drawn cards as dice with weights. High-frequency cards have higher weights; rare cards lower. Redrawing is *Reroll* with *Dice that missed*; the pool shrinks as cards are played.

**Puzzle games** use the goal as a score gate. Falling short by a few points triggers a "close but not quite" message; beating the goal by a margin unlocks bonus rewards. Weights represent board state modifiers (combo bonuses, power-ups).

**Card games** with simultaneous dice elements (e.g., hybrid card+dice systems) can roll multiple pools in parallel. Each player has their own pool; compare them with `RollSum` (higher roll wins).

**Board games** adapt naturally to DiceRoll. Movement uses `RollSum`; combat uses `TargetHitCount`; events use the goal. The *Any multiple* goal type is ideal for games where "any success" passes but higher rolls give bonuses.

**Narrative games** use pools to determine story outcomes. Probability display on choices lets players see odds before committing. Forced rolls during scripted sequences teach mechanics without randomness.

**Endless runners** scale difficulty by increasing pool weights or target values over time. Early waves have favorable odds; late waves use a guaranteed hit to keep players winning occasionally.

**Tower defense** uses pools to model tower attack patterns. Higher waves re-weight attack dice to favor hitting. Player upgrades add dice to defense pools.

**Mining/farming simulators** roll production pools each tick. Pity ensures the player eventually gets lucky streaks, maintaining satisfaction in systems with many ticks.

**Monster collection** games use banner pools to determine rare drops. Pity systems make collection feel achievable without grinding forever.

**Puzzle rogues** (like Slay the Spire) use pools for combat rolls. Deck state modifies pool weights (e.g., powered-up cards have higher weights). Hits determine damage dealt.

**VNs with choices** show roll pools attached to choices. "Confess your feelings (30% success)" displays the actual odds, making choices feel less arbitrary.

**Hex-based strategy** games roll attack pools at combat phase. Terrain or abilities modify target values or weights. Multi-pool support lets both armies roll simultaneously.

**Click games** with prestige mechanics reset pools but increase base die counts per prestige level. Long-term progression emerges naturally from pool scaling.

**Incremental games** that track "lucky rolls" use pity to create rhythm. Players see pity approaching and check back more often, improving retention.

**Fighting games** with RNG elements use weighted pools for special move activation. Combos increase pool size; opponent difficulty increases weights on rare outcomes.

**Platformers with randomized powerups** use pools to determine which powerup drops. Weights favor recently-unfound powerups ; a guaranteed hit gives the missing powerup after N drops.

---

## 13. Scripting

```javascript
const dice = runtime.objects.DiceRoll.getFirstInstance(); // use your object's name

dice.CreateDicePool("attack", "4d6", 6);
dice.Roll("attack");

console.log("Total:", dice.RollSum("attack"), "Hits:", dice.TargetHitCount("attack"));
if (dice.IsGoalReached("attack")) dice.AdvanceThreshold();
```

Everything in the event sheet also works from a script, with the same parameters in the same order. Leave the pool out, or use `""`, for the last pool rolled.

**Actions**

| Action | Method |
|---|---|
| Create pool | `CreateDicePool(name, dice, targetValue)` |
| Set dice / Add dice | `SetDice(pool, dice)` / `AddDice(pool, dice)` |
| Remove die | `RemoveDieFromPool(pool, die)` |
| Set target value | `SetTargetValue(pool, targetValue)` |
| Delete pool / Delete all pools | `DestroyPool(pool)` / `ClearAllPools()` |
| Roll | `Roll(pool)` |
| Reroll | `Reroll(pool, which, die)`, where which is 0 for misses, 1 for hits, 2 for one die |
| Set die result | `ForceRollResult(pool, die, value)` |
| Set goal / Raise goal | `SetGoal(goal)` / `AdvanceThreshold()` |
| Set pity | `ConfigurePity(pool, enabled, guaranteeAfter, boostAfter)` |
| Set hit chance | `SetHitChance(pool, die, chance)` |
| Set face weight / Reset weights | `SetDieWeight(pool, die, face, weight)` / `ResetWeights(pool, die)` |

**Conditions** return true or false:

| Condition | Method |
|---|---|
| Goal is reached | `IsGoalReached(pool)` |
| Pity was used | `WasPityUsed(pool, type)`, where type is 0 for any, 1 for a guaranteed hit, 2 for a boosted chance |
| Pool exists | `PoolExists(pool)` |

**Expressions** are methods with the same names as in [section 11](#11-all-actions-conditions-and-expressions). Always add the brackets, even with no parameters: `dice.Goal()`, `dice.GoalLevel()`, `dice.CurrentPool()`.

**Triggers**: listen with `on(name, callback)` and stop with `off(name, callback)`. Add `{ once: true }` as a third parameter to `on` to hear only the next one.

```javascript
dice.on("OnRollCompleted", (e) => console.log(e.pool, "rolled", dice.RollSum(e.pool)));
dice.on("OnPity", (e) => console.log(e.pool, e.type)); // type is "guarantee" or "boost"
```

| Trigger | Name |
|---|---|
| On roll completed | `OnRollCompleted` |
| On hit | `OnTargetHit` |
| On die rerolled | `OnDieRerolled` |
| On goal reached | `OnThresholdMet` |
| On goal missed | `OnThresholdFailed` |
| On pity | `OnPity` |

In TypeScript, write `getFirstInstance() as any`, because the addon does not include type definitions.

---

## 14. Tips

- Pool names are case-sensitive: `"Attack"` and `"attack"` are different pools. Construct suggests names you have already used as you type.
- If nothing happens when you roll, turn on **Debug mode** and check the browser console for a wrong pool name.
- Dice are numbered from 0, so the last die is `DiceRoll.DiceCount("") - 1`.
- Choose weights carefully: 0 means never, but if every face of a die is 0, the die rolls normally.
- After loading a savegame, pools, weights, misses in a row and the goal are restored. The faces shown by the last roll are not.
