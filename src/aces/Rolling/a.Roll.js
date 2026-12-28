export const config = {
  listName: "Roll",
  displayText: "Roll pool [b]{0}[/b]",
  description: "Roll all the dice in a pool. Uses the Advanced Random object if the project has one.",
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
  // Resolve blank -> current pool, roll it, then make it the current pool.
  const resolvedId = this._resolvePoolId(poolId);
  if (this._roll(resolvedId)) this._activePoolId = resolvedId;
}
