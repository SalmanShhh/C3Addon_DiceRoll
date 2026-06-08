export const config = {
  returnType: "number",
  description: "Sum of all dice face values from the last roll (hits and misses).",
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
  return this._getRollSum(poolId);
}
