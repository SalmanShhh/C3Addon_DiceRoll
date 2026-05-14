export const config = {
  listName: "Pity: Set Hard Pity Cap",
  displayText: "Set hard pity cap for pool {0} to {1}",
  description: "Sets the consecutive miss threshold for hard pity guarantee",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to configure",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "cap",
      name: "Hard Pity Cap",
      desc: "Consecutive misses that trigger guarantee",
      type: "number",
      initialValue: "10",
    },
  ],
};

export const expose = true;

export default function (poolId, cap) {
  this._setHardPityCap(poolId, cap);
}
