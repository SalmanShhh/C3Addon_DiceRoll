export const config = {
  returnType: "number",
  description: "Number of dice in the pool.",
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
  return this._getDiceCount(poolId);
}
