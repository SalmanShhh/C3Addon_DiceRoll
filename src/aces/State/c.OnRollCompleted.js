export const config = {
  listName: "On Roll Completed",
  displayText: "On roll completed for pool {0}",
  description: "Triggered when a pool finishes rolling",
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
  if (poolId === "") return true;
  return this._lastTriggeredPoolId === poolId;
}
