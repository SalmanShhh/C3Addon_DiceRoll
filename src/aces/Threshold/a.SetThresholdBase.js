export const config = {
  listName: "Threshold: Set Threshold Base",
  displayText: "Set threshold base to {0}",
  description: "Changes the base value for threshold calculations",
  params: [
    {
      id: "base",
      name: "Base Value",
      desc: "The new threshold base",
      type: "number",
      initialValue: "6",
    },
  ],
};

export const expose = true;

export default function (base) {
  this._setThresholdBase(base);
}
