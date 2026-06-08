export const config = {
  listName: "Reset Weights",
  displayText: "Reset weights in pool [b]{0}[/b] (die {1}, -1 = all dice)",
  description: "Reset a die to uniform weights (all 1.0). Use a die index of -1 to reset every die in the pool.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to reset (leave blank for the active pool)",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "dieIndex",
      name: "Die Index",
      desc: "Zero-based die index, or -1 to reset all dice",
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
