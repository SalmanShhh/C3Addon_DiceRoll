export const config = {
  returnType: "number",
  description: "Current number of consecutive rolls without a target hit (the pity counter).",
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
  return this._getConsecutiveMisses(poolId);
}
