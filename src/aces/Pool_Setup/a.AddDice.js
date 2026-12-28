export const config = {
  listName: "Add dice",
  displayText: "Add [b]{1}[/b] to pool [b]{0}[/b]",
  description: "Add more dice to a pool. The dice already in it are not changed.",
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
      initialValue: '"1d6"',
    },
  ],
};

export const expose = true;

export default function (poolId, dice) {
  this._setDice(poolId, dice, true);
}
