export const config = {
  listName: "Pool Exists",
  displayText: "Pool {0} exists",
  description: "True if a pool with the given ID has been created",
  isInvertible: true,
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool ID to check",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = false;

export default function (poolId) {
  return this._pools.has(poolId);
}
