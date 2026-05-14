export const config = {
  listName: "Setup: Destroy Pool",
  displayText: "Destroy pool {0}",
  description: "Removes a pool and all its state",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to destroy",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  this._destroyPool(poolId);
}
