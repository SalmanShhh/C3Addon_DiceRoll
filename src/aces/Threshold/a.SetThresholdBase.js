export const config = {
  listName: "Set Threshold Base",
  displayText: "Set threshold base to {0}",
  description: "Change the base value for threshold calculations (the per-tier step in escalating mode, or the divisor in cumulative mode).",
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
