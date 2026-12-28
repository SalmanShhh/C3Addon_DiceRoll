export const config = {
  listName: "Delete pool",
  displayText: "Delete pool [b]{0}[/b]",
  description: "Delete a pool. Does nothing if it does not exist.",
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: "Name of the pool. Leave blank to use the last pool rolled.",
      type: "string",
      autocompleteId: "salmanshh-diceroll-pool",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  this._destroyPool(poolId);
}
