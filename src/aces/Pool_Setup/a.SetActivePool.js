export const config = {
  listName: "Setup: Set Active Pool",
  displayText: "Set active pool to {0}",
  description: "Designates a pool as the active pool for trigger expressions",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to activate",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  this._activePoolId = poolId;
}
