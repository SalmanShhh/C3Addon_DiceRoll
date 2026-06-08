export const config = {
  listName: "Pool exists",
  displayText: "Pool [b]{0}[/b] exists",
  description: "True if a pool with the given ID has been created. Invert to test that it does not exist.",
  isInvertible: true,
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool ID to check (leave blank for the active pool)",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = false;

export default function (poolId) {
  return this._poolExists(poolId);
}
