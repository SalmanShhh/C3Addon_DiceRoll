export const config = {
  listName: "Delete all pools",
  displayText: "Delete all pools",
  description: "Delete every pool and put the goal back to its first level.",
  params: [],
};

export const expose = true;

export default function () {
  this._pools.clear();
  this._activePoolId = null;
  this._thresholdTier = 0;
}
