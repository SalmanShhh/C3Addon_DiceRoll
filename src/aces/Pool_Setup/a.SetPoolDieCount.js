export const config = {
  listName: "Setup: Set Pool Die Count",
  displayText: "Resize pool {0} to {1} d{2}",
  description: "Resizes the pool to a specific die count and face count",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify",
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
  if (pool) {
    pool.dice = Array(diceCount).fill(facesPerDie);
    
    // Reinitialize weights for all dice (uniform)
    pool.weights = [];
    for (let i = 0; i < diceCount; i++) {
      const newWeights = {};
      for (let f = 1; f <= facesPerDie; f++) {
        newWeights[f] = 1.0;
      }
      pool.weights.push(newWeights);
    }
  }
}
