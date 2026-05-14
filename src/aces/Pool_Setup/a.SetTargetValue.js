export const config = {
  listName: "Setup: Set Target Value",
  displayText: "Set pool {0} target value to {1}",
  description: "Changes the target face value for a pool",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify",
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
  if (pool) {
    pool.targetValue = targetValue;
  }
}
