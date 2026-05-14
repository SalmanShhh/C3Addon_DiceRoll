export const config = {
  listName: "Pity: Set Soft Pity Start",
  displayText: "Set soft pity start for pool {0} to {1}",
  description: "Sets the consecutive miss threshold for soft pity boost",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to configure",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "start",
      name: "Soft Pity Start",
      desc: "Consecutive misses before soft pity begins",
      type: "number",
      initialValue: "7",
    },
  ],
};

export const expose = true;

export default function (poolId, start) {
  this._setSoftPityStart(poolId, start);
}
