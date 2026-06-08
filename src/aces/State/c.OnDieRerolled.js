export const config = {
  listName: "On die rerolled",
  displayText: "On die rerolled for pool [b]{0}[/b]",
  description: "Triggered after a single die is rerolled. Leave the pool ID blank to match any pool.",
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
