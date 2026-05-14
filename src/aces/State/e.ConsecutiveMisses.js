export const config = {
  returnType: "number",
  description: "Number of consecutive rolls without a target hit",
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
  return this._getConsecutiveMisses(pool);
}
