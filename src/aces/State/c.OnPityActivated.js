export const config = {
  listName: "On hard pity activated",
  displayText: "On hard pity activated for pool [b]{0}[/b]",
  description: "Triggered when hard pity forces a guaranteed hit on this roll. Leave the pool ID blank to match any pool.",
  isTrigger: true,
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "Match only this pool (leave blank for any pool)",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = false;

export default function (poolId) {
  return poolId === "" || this._lastTriggeredPoolId === poolId;
}
