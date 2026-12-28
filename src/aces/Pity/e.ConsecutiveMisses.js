export const config = {
  returnType: "number",
  description: "Number of rolls in a row with no hit.",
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
  return this._getConsecutiveMisses(poolId);
}
