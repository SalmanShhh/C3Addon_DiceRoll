export const config = {
  returnType: "number",
  description: "Sum of the face values of dice that hit the target on the last roll.",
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
  return this._getTargetHitSum(poolId);
}
