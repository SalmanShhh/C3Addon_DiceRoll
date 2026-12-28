export const config = {
  returnType: "number",
  description: "How likely a face is, where 1 is normal.",
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: 'Name of the pool, or "" for the last pool rolled',
      type: "string",
    },
    {
      id: "dieIndex",
      name: "Die",
      desc: "Number of the die, where 0 is the first die",
      type: "number",
    },
    {
      id: "faceValue",
      name: "Face",
      desc: "The face to check",
      type: "number",
    },
  ],
};

export const expose = false;

export default function (poolId, dieIndex, faceValue) {
  return this._getDieWeight(poolId, dieIndex, faceValue);
}
