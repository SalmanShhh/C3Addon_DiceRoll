export const config = {
  returnType: "number",
  description: "Weight value for a specific die face",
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
