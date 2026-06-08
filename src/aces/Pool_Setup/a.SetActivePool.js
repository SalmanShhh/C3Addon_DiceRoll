export const config = {
  listName: "Set Active Pool",
  displayText: "Set active pool to [b]{0}[/b]",
  description: "Designate the default pool. Actions and expressions with a blank pool ID then target this pool.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to make active",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  this._activePoolId = poolId;
}
