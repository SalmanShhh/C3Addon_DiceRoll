export const config = {
  listName: "Remove Die",
  displayText: "Remove die {1} from pool [b]{0}[/b]",
  description: "Remove a die from a pool by index, together with its weights.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify (leave blank for the active pool)",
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
  if (!pool || pool.dice.length === 0) return;
  const idx = Math.max(0, Math.min(dieIndex, pool.dice.length - 1));
  pool.dice.splice(idx, 1);
  pool.weights.splice(idx, 1);
}
