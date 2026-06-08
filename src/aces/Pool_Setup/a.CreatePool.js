export const config = {
  listName: "Create Pool",
  displayText: "Create pool [b]{0}[/b] with {1} d{2} targeting {3}",
  description: "Create a new pool of identical dice that roll together and share a target value.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "Unique identifier for this pool",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "diceCount",
      name: "Dice Count",
      desc: "Number of dice in the pool",
      type: "number",
      initialValue: "6",
    },
    {
      id: "facesPerDie",
      name: "Faces Per Die",
      desc: "Number of faces on each die",
      type: "number",
      initialValue: "6",
    },
    {
      id: "targetValue",
      name: "Target Value",
      desc: "The face value that counts as a hit",
      type: "number",
      initialValue: "6",
    },
  ],
};

export const expose = true;

export default function (poolId, diceCount, facesPerDie, targetValue) {
  this._createPool(poolId, {
    diceCount: diceCount,
    facesPerDie: facesPerDie,
    targetValue: targetValue,
  });
}
