export const config = {
  listName: "Combat: Reroll Die",
  displayText: "Reroll die {1} in pool {0}",
  description: "Rerolls a single die without re-evaluating threshold",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool containing the die",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "dieIndex",
      name: "Die Index",
      desc: "Zero-based index of the die",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex) {
  this._rerollDie(poolId, dieIndex);
}
