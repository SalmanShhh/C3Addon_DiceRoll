export const config = {
  listName: "On Threshold Failed",
  displayText: "On threshold failed for pool {0}",
  description: "Triggered when a roll fails to meet the threshold",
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
