export const config = {
  listName: "Set dice",
  displayText: "Set pool [b]{0}[/b] dice to [b]{1}[/b]",
  description: "Replace all the dice in a pool. The new dice have even weights.",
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
      id: "dice",
      name: "Dice",
      desc: 'Dice to use, such as "4d6" or "2d6 + 1d20"',
      type: "string",
      initialValue: '"6d6"',
    },
  ],
};

export const expose = true;

export default function (poolId, dice) {
  this._setDice(poolId, dice, false);
}
