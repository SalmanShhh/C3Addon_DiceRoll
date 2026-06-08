export const config = {
  listName: "Clear All Pools",
  displayText: "Clear all pools",
  description: "Destroy every pool and reset the shared threshold tier back to 0.",
  params: [],
};

export const expose = true;

export default function () {
  this._pools.clear();
  this._activePoolId = null;
  this._thresholdTier = 0;
}
