export const config = {
  listName: "Roll",
  displayText: "Roll pool [b]{0}[/b]",
  description: "Roll every die in a pool, then evaluate the threshold and fire triggers. Leave the pool ID blank to roll the active pool.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to roll (leave blank for the active pool)",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  // Resolve blank -> active pool, roll it, then make it the active pool.
  const resolvedId = this._resolvePoolId(poolId);
  if (!resolvedId) return;
  this._roll(resolvedId);
  this._activePoolId = resolvedId;
}
