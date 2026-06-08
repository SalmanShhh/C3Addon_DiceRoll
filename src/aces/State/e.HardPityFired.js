export const config = {
  returnType: "number",
  description: "1 if hard pity forced a hit on the last roll, 0 otherwise.",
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
  return this._getHardPityFired(poolId) ? 1 : 0;
}
