export const config = {
  returnType: "number",
  description: "Face value shown by a die in the last roll, by index.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to query (leave blank for the active pool)",
      type: "string",
    },
    {
      id: "dieIndex",
      name: "Die Index",
      desc: "Zero-based index of the die",
      type: "number",
    },
  ],
};

export const expose = false;

export default function (poolId, dieIndex) {
  return this._getDiceResult(poolId, dieIndex);
}
