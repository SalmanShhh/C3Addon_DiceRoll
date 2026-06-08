export const config = {
  listName: "On target hit",
  displayText: "On target hit for pool [b]{0}[/b]",
  description: "Triggered when a roll lands at least one die on the target value. Leave the pool ID blank to match any pool.",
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
