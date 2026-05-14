export const config = {
  listName: "Setup: Clear All Pools",
  displayText: "Clear all pools",
  description: "Destroys every registered pool",
  params: [],
};

export const expose = true;

export default function () {
  this._pools.clear();
  this._activePoolId = null;
  this._thresholdTier = 0;
}
