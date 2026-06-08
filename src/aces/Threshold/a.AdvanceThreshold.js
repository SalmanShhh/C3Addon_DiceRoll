export const config = {
  listName: "Advance Threshold",
  displayText: "Advance threshold to the next tier",
  description: "Move to the next tier in escalating-tier mode, raising the bar a roll must clear. Has no effect in cumulative-multiples mode.",
  params: [],
};

export const expose = true;

export default function () {
  this._advanceThreshold();
}
