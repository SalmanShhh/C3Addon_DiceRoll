export const config = {
  listName: "Combat: Roll Active",
  displayText: "Roll the active pool",
  description: "Rolls the pool set by Set Active Pool",
  params: [],
};

export const expose = true;

export default function () {
  if (this._activePoolId) {
    this._roll(this._activePoolId);
  }
}
