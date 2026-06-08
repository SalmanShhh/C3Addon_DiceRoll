export const config = {
  listName: "Reroll",
  displayText: "Reroll [b]{1}[/b] in pool [b]{0}[/b] (single-die index {2})",
  description: "Reroll part of the last roll: only the misses, only the hits, or a single die by index.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to reroll (leave blank for the active pool)",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "mode",
      name: "What To Reroll",
      desc: "Which dice to reroll. 'Single die' uses the index below.",
      type: "combo",
      initialValue: "misses",
      items: [
        { misses: "Misses (re-evaluates threshold)" },
        { hits: "Hits (re-evaluates threshold)" },
        { die: "Single die (no threshold change)" },
      ],
    },
    {
      id: "dieIndex",
      name: "Die Index",
      desc: "Zero-based die index, used only when rerolling a single die",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (poolId, mode, dieIndex) {
  // Combo params arrive as a 0-based index: 0 = misses, 1 = hits, 2 = single die.
  switch (mode) {
    case 0:
      this._rerollByOutcome(poolId, "misses");
      break;
    case 1:
      this._rerollByOutcome(poolId, "hits");
      break;
    case 2:
      this._rerollDie(poolId, dieIndex);
      break;
  }
}
