export const config = {
  returnType: "number",
  description: "The current weight of a specific face on a specific die.",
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
    {
      id: "faceValue",
      name: "Face Value",
      desc: "The face to query",
      type: "number",
    },
  ],
};

export const expose = false;

export default function (poolId, dieIndex, faceValue) {
  return this._getDieWeight(poolId, dieIndex, faceValue);
}
