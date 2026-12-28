export const config = {
  listName: "Remove die",
  displayText: "Remove die {1} from pool [b]{0}[/b]",
  description: "Remove one die from a pool.",
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: "Name of the pool. Leave blank to use the last pool rolled.",
      type: "string",
      autocompleteId: "salmanshh-diceroll-pool",
      initialValue: '""',
    },
    {
      id: "dieIndex",
      name: "Die",
      desc: "Number of the die to remove, where 0 is the first die",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex) {
  const pool = this._getPool(poolId);
  if (!pool || pool.dice.length === 0) return;
  const idx = Math.max(0, Math.min(dieIndex, pool.dice.length - 1));
  pool.dice.splice(idx, 1);
  pool.weights.splice(idx, 1);
}
