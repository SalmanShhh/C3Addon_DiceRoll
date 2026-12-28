export const config = {
  listName: "Reroll",
  displayText: "Reroll [b]{1}[/b] in pool [b]{0}[/b] (die {2})",
  description: "Roll some of the dice again after a roll. Rerolling misses or hits checks the goal again. Rerolling one die only triggers 'On die rerolled'.",
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: "Name of the pool. Leave blank to use the last pool rolled.",
      type: "string",
      autocompleteId: "salmanshh-diceroll-pool",
      initialValue: '""',
    },
    {
      id: "mode",
      name: "Reroll",
      desc: "Which dice to roll again",
      type: "combo",
      items: [
        { misses: "Dice that missed" },
        { hits: "Dice that hit" },
        { die: "One die" },
      ],
      initialValue: "misses",
    },
    {
      id: "dieIndex",
      name: "Die",
      desc: "Only used for 'One die': number of the die, where 0 is the first die",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (poolId, mode, dieIndex) {
  // Combo params arrive as a 0-based index: 0 = misses, 1 = hits, 2 = single die.
  switch (mode) {
    case 0:
      this._rerollByOutcome(poolId, "misses");
      break;
    case 1:
      this._rerollByOutcome(poolId, "hits");
      break;
    case 2:
      this._rerollDie(poolId, dieIndex);
      break;
  }
}
