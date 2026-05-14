export const config = {
  listName: "On Target Hit",
  displayText: "On target hit for pool {0}",
  description: "Triggered when a roll results in at least one target hit",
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
