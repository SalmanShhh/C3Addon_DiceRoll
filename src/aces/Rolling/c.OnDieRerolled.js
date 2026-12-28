export const config = {
  listName: "On die rerolled",
  displayText: "On pool [b]{0}[/b] die rerolled",
  description: "Triggered after 'Reroll' is used on one die.",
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
