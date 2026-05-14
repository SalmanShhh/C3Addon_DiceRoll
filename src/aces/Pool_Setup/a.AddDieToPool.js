export const config = {
  listName: "Setup: Add Die To Pool",
  displayText: "Add d{1} to pool {0}",
  description: "Adds one die to the pool",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify",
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
  if (pool) {
    pool.dice.push(facesPerDie);
    
    // Initialize weights for new die (uniform)
    const newWeights = {};
    for (let i = 1; i <= facesPerDie; i++) {
      newWeights[i] = 1.0;
    }
    pool.weights.push(newWeights);
  }
}
