export const config = {
  listName: "Set Target Value",
  displayText: "Set pool [b]{0}[/b] target value to {1}",
  description: "Change which face value counts as a hit. Probability expressions update immediately.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify (leave blank for the active pool)",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "targetValue",
      name: "Target Value",
      desc: "The new target face value",
      type: "number",
      initialValue: "6",
    },
  ],
};

export const expose = true;

export default function (poolId, targetValue) {
  const pool = this._getPool(poolId);
  if (pool) pool.targetValue = targetValue;
}
