export const config = {
  listName: "On threshold failed",
  displayText: "On threshold failed for pool [b]{0}[/b]",
  description: "Triggered when a roll's qualifying total falls short of the current threshold. Leave the pool ID blank to match any pool.",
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
