export const config = {
  listName: "Combat: Reroll Misses",
  displayText: "Reroll all misses in pool {0}",
  description: "Rerolls every die that didn't show the target value",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to reroll",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  this._rerollMisses(poolId);
}
