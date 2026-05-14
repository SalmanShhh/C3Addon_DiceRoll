export const config = {
  listName: "Setup: Set Die Weights From JSON",
  displayText: "Set pool {0} die {1} weights from JSON {2}",
  description: "Sets all face weights for a die from JSON object",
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
      id: "json",
      name: "JSON",
      desc: "JSON object with face values as keys and weights as values",
      type: "string",
      initialValue: '"{}"',
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex, json) {
  this._setDieWeightsFromJSON(poolId, dieIndex, json);
}
