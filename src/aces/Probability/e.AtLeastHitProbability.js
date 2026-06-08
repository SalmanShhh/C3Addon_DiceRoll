export const config = {
  returnType: "number",
  description: "Probability (0-1) of at least N dice hitting the target. Uniform pools only; mixed-face pools return 0.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to analyze (leave blank for the active pool)",
      type: "string",
    },
    {
      id: "count",
      name: "Count",
      desc: "Minimum number of hits",
      type: "number",
    },
  ],
};

export const expose = false;

export default function (poolId, count) {
  return this._calculateAtLeastHitProbability(poolId, count);
}
