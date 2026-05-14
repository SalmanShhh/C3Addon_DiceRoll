export const config = {
  returnType: "number",
  description: "Target hit probability adjusted for current pity state (0-1)",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to analyze (leave empty for active pool)",
      type: "string",
    },
  ],
};

export const expose = false;

export default function (poolId) {
  const pool = poolId === "" ? this._activePoolId : poolId;
  return this._getAdjustedTargetProbability(pool);
}
