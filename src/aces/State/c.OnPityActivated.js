export const config = {
  listName: "On Pity Activated",
  displayText: "On hard pity activated for pool {0}",
  description: "Triggered when hard pity forces a guaranteed hit",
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
