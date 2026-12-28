export const config = {
  returnType: "number",
  description: "Number of dice that hit in the last roll.",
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
  return this._getTargetHitCount(poolId);
}
