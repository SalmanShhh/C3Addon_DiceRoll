export const config = {
  listName: "On Soft Pity Entered",
  displayText: "On soft pity entered for pool {0}",
  description: "Triggered when soft pity boost activates",
  isTrigger: true,
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "Filter by pool ID (leave empty for any pool)",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = false;

export default function (poolId) {
  if (poolId !== "" && this._lastTriggeredPoolId !== poolId) return false;
  return true;
}
