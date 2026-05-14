export const config = {
  listName: "Combat: Roll",
  displayText: "Roll pool {0}",
  description: "Rolls all dice in the pool and evaluates threshold",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to roll",
      type: "string",
      initialValue: '"pool1"',
    },
  ],
};

export const expose = true;

export default function (poolId) {
  this._roll(poolId);
  this._activePoolId = poolId;
}
