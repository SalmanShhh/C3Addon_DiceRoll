export const config = {
  returnType: "number",
  description: "1 if threshold was met on last roll, 0 otherwise",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to query (leave empty for active pool)",
      type: "string",
    },
  ],
};

export const expose = false;

export default function (poolId) {
  const pool = poolId === "" ? this._activePoolId : poolId;
  return this._isThresholdMet(pool) ? 1 : 0;
}
