export const config = {
  listName: "Reset weights",
  displayText: "Reset pool [b]{0}[/b] die {1} weights",
  description: "Make every face equally likely again.",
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
      id: "dieIndex",
      name: "Die",
      desc: "Number of the die, where 0 is the first die. Use -1 for every die.",
      type: "number",
      initialValue: "-1",
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex) {
  // -1 (or any negative index) resets the whole pool; otherwise just one die.
  if (dieIndex < 0) {
    this._resetAllWeights(poolId);
  } else {
    this._resetDieWeights(poolId, dieIndex);
  }
}
