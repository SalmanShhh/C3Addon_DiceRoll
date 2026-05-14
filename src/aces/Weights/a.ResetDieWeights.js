export const config = {
  listName: "Setup: Reset Die Weights",
  displayText: "Reset weights for pool {0} die {1}",
  description: "Resets a die to uniform weights (all 1.0)",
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
  ],
};

export const expose = true;

export default function (poolId, dieIndex) {
  this._resetDieWeights(poolId, dieIndex);
}
