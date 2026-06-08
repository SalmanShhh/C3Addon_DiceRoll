export const config = {
  listName: "Add Die",
  displayText: "Add a d{1} to pool [b]{0}[/b]",
  description: "Append one die to a pool. The new die starts with uniform weights.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify (leave blank for the active pool)",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "facesPerDie",
      name: "Faces Per Die",
      desc: "Number of faces on the new die",
      type: "number",
      initialValue: "6",
    },
  ],
};

export const expose = true;

export default function (poolId, facesPerDie) {
  const pool = this._getPool(poolId);
  if (!pool) return;
  pool.dice.push(facesPerDie);
  pool.weights.push(this._uniformWeights(facesPerDie));
}
