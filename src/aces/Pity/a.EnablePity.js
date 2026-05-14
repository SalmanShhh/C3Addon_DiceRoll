export const config = {
  listName: "Pity: Enable Pity",
  displayText: "Enable pity for pool {0}",
  description: "Activates the pity system for a pool",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to enable pity for",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  this._enablePity(poolId);
}
