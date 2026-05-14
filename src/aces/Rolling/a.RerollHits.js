export const config = {
  listName: "Combat: Reroll Hits",
  displayText: "Reroll all hits in pool {0}",
  description: "Rerolls every die that showed the target value",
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
  this._rerollHits(poolId);
}
