export const config = {
  listName: "Pity: Disable Pity",
  displayText: "Disable pity for pool {0}",
  description: "Deactivates the pity system for a pool",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to disable pity for",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  this._disablePity(poolId);
}
