export const config = {
  listName: "On soft pity entered",
  displayText: "On soft pity entered for pool [b]{0}[/b]",
  description: "Triggered the first roll on which the soft pity boost becomes active for a pool. Leave the pool ID blank to match any pool.",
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
