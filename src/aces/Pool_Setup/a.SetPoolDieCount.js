export const config = {
  listName: "Resize Pool",
  displayText: "Resize pool [b]{0}[/b] to {1} d{2}",
  description: "Replace a pool's dice with a fresh set of identical dice. Resets all weights to uniform.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify (leave blank for the active pool)",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "diceCount",
      name: "Dice Count",
      desc: "Number of dice",
      type: "number",
      initialValue: "6",
    },
    {
      id: "facesPerDie",
      name: "Faces Per Die",
      desc: "Faces on each die",
      type: "number",
      initialValue: "6",
    },
  ],
};

export const expose = true;

export default function (poolId, diceCount, facesPerDie) {
  const pool = this._getPool(poolId);
  if (!pool) return;
  pool.dice = Array(diceCount).fill(facesPerDie);
  pool.weights = pool.dice.map(() => this._uniformWeights(facesPerDie));
}
