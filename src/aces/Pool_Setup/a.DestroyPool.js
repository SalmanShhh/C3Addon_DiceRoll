export const config = {
  listName: "Destroy Pool",
  displayText: "Destroy pool [b]{0}[/b]",
  description: "Remove a pool and all of its state. Safe to call on a pool that does not exist.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to destroy (leave blank for the active pool)",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  this._destroyPool(poolId);
}
