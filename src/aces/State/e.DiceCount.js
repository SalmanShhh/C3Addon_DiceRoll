export const config = {
  returnType: "number",
  description: "Returns the number of dice in the specified pool. Use with a Repeat loop and DiceResult to iterate all results.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to query (leave empty to use the active pool)",
      type: "string",
    },
  ],
};

export const expose = false;

export default function (poolId) {
  const resolvedId = poolId === "" ? this._activePoolId : poolId;
  const pool = this._pools.get(resolvedId);
  return pool ? pool.dice.length : 0;
}
