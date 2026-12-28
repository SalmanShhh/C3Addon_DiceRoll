export const config = {
  listName: "Set face weight",
  displayText: "Set pool [b]{0}[/b] die {1} face {2} weight to {3}",
  description: "Make a face more or less likely to be rolled.",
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
    {
      id: "faceValue",
      name: "Face",
      desc: "The face to change",
      type: "number",
      initialValue: "6",
    },
    {
      id: "weight",
      name: "Weight",
      desc: "How likely the face is: 1 is normal, 2 is twice as likely, 0 is never",
      type: "number",
      initialValue: "2",
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex, faceValue, weight) {
  this._setDieWeight(poolId, dieIndex, faceValue, weight);
}
