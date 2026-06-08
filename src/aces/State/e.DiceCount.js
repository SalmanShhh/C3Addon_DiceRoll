export const config = {
  returnType: "number",
  description: "Number of dice in a pool. Pair with a Repeat loop and DiceResult to read every die.",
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
  return this._getDiceCount(poolId);
}
