export const config = {
  listName: "On goal missed",
  displayText: "On pool [b]{0}[/b] goal missed",
  description: "Triggered after a roll where the hit dice do not add up to the goal.",
  isTrigger: true,
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: "Name of the pool to react to. Leave blank for any pool.",
      type: "string",
      autocompleteId: "salmanshh-diceroll-pool",
      initialValue: '""',
    },
  ],
};

export const expose = false;

export default function (poolId) {
  return poolId === "" || this._lastTriggeredPoolId === poolId;
}
