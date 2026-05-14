export const config = {
  listName: "Threshold: Advance Threshold",
  displayText: "Advance threshold to next tier",
  description: "Increases the threshold tier (escalating mode)",
  params: [],
};

export const expose = true;

export default function () {
  this._advanceThreshold();
}
