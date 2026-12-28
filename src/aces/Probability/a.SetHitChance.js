export const config = {
  listName: "Set hit chance",
  displayText: "Set pool [b]{0}[/b] die {1} hit chance to {2}",
  description: "Set how likely each die is to show the target value. The other faces share the rest. Dice added later start with even odds.",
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
      id: "dieIndex",
      name: "Die",
      desc: "Number of the die, where 0 is the first die. Use -1 for every die.",
      type: "number",
      initialValue: "-1",
    },
    {
      id: "chance",
      name: "Chance",
      desc: "Chance of a hit on one die, from 0 (never) to 1 (always). 0.2 is 20%.",
      type: "number",
      initialValue: "0.2",
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex, chance) {
  this._setHitChance(poolId, dieIndex, chance);
}
