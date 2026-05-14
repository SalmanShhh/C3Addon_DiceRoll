export const config = {
  listName: "Setup: Set Die Weight",
  displayText: "Set pool {0} die {1} face {2} weight to {3}",
  description: "Sets the weight for a specific die face",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "dieIndex",
      name: "Die Index",
      desc: "Zero-based index of the die",
      type: "number",
      initialValue: "0",
    },
    {
      id: "faceValue",
      name: "Face Value",
      desc: "The face to weight",
      type: "number",
      initialValue: "6",
    },
    {
      id: "weight",
      name: "Weight",
      desc: "Weight value (0 or higher; 1.0 = normal)",
      type: "number",
      initialValue: "1",
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex, faceValue, weight) {
  this._setDieWeight(poolId, dieIndex, faceValue, weight);
}
