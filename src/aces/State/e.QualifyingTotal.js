export const config = {
  returnType: "number",
  description: "Sum of qualifying dice (same as target hit sum)",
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
  return this._getQualifyingTotal(pool);
}
