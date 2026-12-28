export const config = {
  listName: "On roll completed",
  displayText: "On pool [b]{0}[/b] roll completed",
  description: "Triggered after a pool is rolled, or after its misses or hits are rerolled.",
  isTrigger: true,
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: "Name of the pool to react to. Leave blank for any pool.",
      type: "string",
      autocompleteId: "salmanshh-diceroll-pool",
      initialValue: '""',
    },
  ],
};

export const expose = false;

export default function (poolId) {
  return poolId === "" || this._lastTriggeredPoolId === poolId;
}
