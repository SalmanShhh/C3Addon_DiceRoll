export const config = {
  listName: "Set target value",
  displayText: "Set pool [b]{0}[/b] target value to {1}",
  description: "Change which face counts as a hit.",
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: "Name of the pool. Leave blank to use the last pool rolled.",
      type: "string",
      autocompleteId: "salmanshh-diceroll-pool",
      initialValue: '""',
    },
    {
      id: "targetValue",
      name: "Target value",
      desc: "The face that counts as a hit",
      type: "number",
      initialValue: "6",
    },
  ],
};

export const expose = true;

export default function (poolId, targetValue) {
  const pool = this._getPool(poolId);
  if (pool) pool.targetValue = targetValue;
}
