export const config = {
  listName: "Setup: Remove Die From Pool",
  displayText: "Remove die at index {1} from pool {0}",
  description: "Removes a die from the pool by index",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "dieIndex",
      name: "Die Index",
      desc: "Zero-based index of the die to remove",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex) {
  const pool = this._getPool(poolId);
  if (pool && pool.dice.length > 0) {
    const idx = Math.min(dieIndex, pool.dice.length - 1);
    pool.dice.splice(idx, 1);
    pool.weights.splice(idx, 1);
  }
}
