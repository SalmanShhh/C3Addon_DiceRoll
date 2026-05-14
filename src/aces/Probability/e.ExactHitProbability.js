export const config = {
  returnType: "number",
  description: "Probability of exactly N dice showing the target value (0-1)",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to analyze (leave empty for active pool)",
      type: "string",
    },
    {
      id: "count",
      name: "Count",
      desc: "Exact number of hits",
      type: "number",
    },
  ],
};

export const expose = false;

export default function (poolId, count) {
  const pool = poolId === "" ? this._activePoolId : poolId;
  return this._calculateExactHitProbability(pool, count);
}
