export const config = {
  listName: "Goal is reached",
  displayText: "Pool [b]{0}[/b] goal is reached",
  description: "True if the pool's last roll reached the goal.",
  isInvertible: true,
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: "Name of the pool. Leave blank to use the last pool rolled.",
      type: "string",
      autocompleteId: "salmanshh-diceroll-pool",
      initialValue: '""',
    },
  ],
};

export const expose = false;

export default function (poolId) {
  return this._isThresholdMet(poolId);
}
