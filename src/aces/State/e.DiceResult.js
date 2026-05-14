export const config = {
  returnType: "number",
  description: "Face value of a die by index",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to query",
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
  const pool = poolId === "" ? this._activePoolId : poolId;
  return this._getDiceResult(pool, dieIndex);
}
