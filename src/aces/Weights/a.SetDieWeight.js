export const config = {
  listName: "Set Die Weight",
  displayText: "Set pool [b]{0}[/b] die {1} face {2} weight to {3}",
  description: "Bias a single face on a single die. Weight 1.0 is normal, 2.0 is twice as likely, 0.5 is half as likely.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to modify (leave blank for the active pool)",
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
      id: "faceValue",
      name: "Face Value",
      desc: "The face to weight",
      type: "number",
      initialValue: "6",
    },
    {
      id: "weight",
      name: "Weight",
      desc: "Weight value (0 or higher; 1.0 = normal)",
      type: "number",
      initialValue: "1",
    },
  ],
};

export const expose = true;

export default function (poolId, dieIndex, faceValue, weight) {
  this._setDieWeight(poolId, dieIndex, faceValue, weight);
}
