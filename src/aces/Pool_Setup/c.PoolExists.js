export const config = {
  listName: "Pool exists",
  displayText: "Pool [b]{0}[/b] exists",
  description: "True if there is a pool with this name.",
  isInvertible: true,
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

export const expose = false;

export default function (poolId) {
  return this._poolExists(poolId);
}
