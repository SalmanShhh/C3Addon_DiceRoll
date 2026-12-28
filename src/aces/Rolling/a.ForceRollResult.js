export const config = {
  listName: "Set die result",
  displayText: "Set die {1} in pool [b]{0}[/b] to {2}",
  description: "Make a die show a face without rolling it. Useful for tutorials. Triggers 'On roll completed' but not the goal triggers.",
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
      desc: "Number of the die, where 0 is the first die",
      type: "number",
      initialValue: "0",
    },
    {
      id: "value",
      name: "Value",
      desc: "The face to show",
      type: "number",
      initialValue: "6",
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex, value) {
  this._forceRollResult(poolId, dieIndex, value);
}
