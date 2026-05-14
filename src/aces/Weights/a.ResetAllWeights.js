export const config = {
  listName: "Setup: Reset All Weights",
  displayText: "Reset all weights in pool {0}",
  description: "Resets all dice in a pool to uniform weights",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to reset",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  this._resetAllWeights(poolId);
}
