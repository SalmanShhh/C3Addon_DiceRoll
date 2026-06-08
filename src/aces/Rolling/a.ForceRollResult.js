export const config = {
  listName: "Force Die Result",
  displayText: "Force die {1} in pool [b]{0}[/b] to show {2}",
  description: "Set a die to a fixed value without rolling. Useful for tutorials and scripted sequences. Does not re-evaluate the threshold.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool containing the die (leave blank for the active pool)",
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
    {
      id: "value",
      name: "Value",
      desc: "The face value to set",
      type: "number",
      initialValue: "6",
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex, value) {
  this._forceRollResult(poolId, dieIndex, value);
}
