export const config = {
  returnType: "number",
  description: "The face a die is showing.",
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
  ],
};

export const expose = false;

export default function (poolId, dieIndex) {
  return this._getDiceResult(poolId, dieIndex);
}
