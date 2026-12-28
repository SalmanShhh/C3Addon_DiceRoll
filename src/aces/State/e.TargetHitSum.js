export const config = {
  returnType: "number",
  description: "Total of only the dice that hit in the last roll. This is what is compared with the goal.",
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
  return this._getTargetHitSum(poolId);
}
