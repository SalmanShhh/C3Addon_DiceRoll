export const config = {
  listName: "On pity",
  displayText: "On pool [b]{0}[/b] pity ([b]{1}[/b])",
  description: "Triggered when pity guarantees a hit, or when the boosted chance starts.",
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
    {
      id: "type",
      name: "Type",
      desc: "Which kind of pity to react to",
      type: "combo",
      items: [
        { any: "Any" },
        { guarantee: "Guaranteed hit" },
        { boost: "Boosted chance" },
      ],
      initialValue: "guarantee",
    },
  ],
};

export const expose = false;

export default function (poolId, type) {
  // Combo params arrive as a 0-based index: 0 = any, 1 = guarantee, 2 = boost.
  const wantedType = ["", "guarantee", "boost"][type];
  if (wantedType && wantedType !== this._lastPityType) return false;
  return poolId === "" || this._lastTriggeredPoolId === poolId;
}
