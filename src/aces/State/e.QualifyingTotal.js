export const config = {
  returnType: "number",
  description: "The value compared against the threshold (the sum of the hit dice).",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to query (leave blank for the active pool)",
      type: "string",
    },
  ],
};

export const expose = false;

export default function (poolId) {
  return this._getQualifyingTotal(poolId);
}
