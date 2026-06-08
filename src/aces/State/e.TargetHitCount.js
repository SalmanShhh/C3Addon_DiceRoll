export const config = {
  returnType: "number",
  description: "How many dice showed the target value on the last roll.",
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
  return this._getTargetHitCount(poolId);
}
