export const config = {
  listName: "Set pity",
  displayText: "Set pool [b]{0}[/b] pity to {1} (guarantee after {2} misses, boost after {3})",
  description: "Protect players from bad luck by helping them after several rolls in a row with no hit.",
  params: [
    {
      id: "poolId",
      name: "Pool",
      desc: "Name of the pool. Leave blank to use the last pool rolled.",
      type: "string",
      autocompleteId: "salmanshh-diceroll-pool",
      initialValue: '""',
    },
    {
      id: "enabled",
      name: "Enabled",
      desc: "Turn pity on or off",
      type: "boolean",
      initialValue: "true",
    },
    {
      id: "hardPityCap",
      name: "Guarantee after",
      desc: "Number of misses in a row before the next roll is a guaranteed hit",
      type: "number",
      initialValue: "10",
    },
    {
      id: "softPityStart",
      name: "Boost after",
      desc: "Number of misses in a row before hits start to become more likely",
      type: "number",
      initialValue: "7",
    },
  ],
};

export const expose = true;

export default function (poolId, enabled, hardPityCap, softPityStart) {
  this._configurePity(poolId, enabled, hardPityCap, softPityStart);
}
