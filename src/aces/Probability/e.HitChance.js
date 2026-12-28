export const config = {
  returnType: "number",
  description: "Chance from 0 to 1 that the next roll gets at least this many hits. Includes weights and pity.",
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: 'Name of the pool, or "" for the last pool rolled',
      type: "string",
    },
    {
      id: "hits",
      name: "Hits",
      desc: "The fewest hits you want",
      type: "number",
    },
  ],
};

export const expose = false;

export default function (poolId, hits) {
  return this._hitChance(poolId, hits);
}
