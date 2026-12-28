export const config = {
  returnType: "number",
  description: "Total of all the dice in the last roll.",
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: 'Name of the pool, or "" for the last pool rolled',
      type: "string",
    },
  ],
};

export const expose = false;

export default function (poolId) {
  return this._getRollSum(poolId);
}
