export const config = {
  listName: "On Die Rerolled",
  displayText: "On die rerolled for pool {0}",
  description: "Triggered after a single die is rerolled",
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
