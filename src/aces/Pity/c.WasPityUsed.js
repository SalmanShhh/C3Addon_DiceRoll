export const config = {
  listName: "Pity was used",
  displayText: "Pool [b]{0}[/b] pity was used ([b]{1}[/b])",
  description: "True if pity helped the pool's last roll.",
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
    {
      id: "type",
      name: "Type",
      desc: "Which kind of pity to check for",
      type: "combo",
      items: [
        { any: "Any" },
        { guarantee: "Guaranteed hit" },
        { boost: "Boosted chance" },
      ],
      initialValue: "any",
    },
  ],
};

export const expose = false;

export default function (poolId, type) {
  // Combo params arrive as a 0-based index: 0 = any, 1 = guarantee, 2 = boost.
  const guaranteed = this._getHardPityFired(poolId);
  const boosted = this._getSoftPityActive(poolId);
  return [guaranteed || boosted, guaranteed, boosted][type];
}
