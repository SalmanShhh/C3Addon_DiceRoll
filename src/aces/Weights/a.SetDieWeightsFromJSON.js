export const config = {
  listName: "Set Die Weights (from JSON)",
  displayText: "Set pool [b]{0}[/b] die {1} weights from JSON {2}",
  description: "Set every face weight of a die at once from a JSON object whose keys are face values and values are weights.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify (leave blank for the active pool)",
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
      desc: 'JSON object of face:weight pairs, e.g. {"6": 3, "1": 0.5}',
      type: "string",
      initialValue: '"{}"',
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex, json) {
  this._setDieWeightsFromJSON(poolId, dieIndex, json);
}
