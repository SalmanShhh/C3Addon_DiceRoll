export const config = {
  listName: "Raise goal",
  displayText: "Raise goal to the next level",
  description: "Raise the goal by its starting amount, for example 6, then 12, then 18. Has no effect if the 'Goal type' property is 'Any multiple'.",
  params: [],
};

export const expose = true;

export default function () {
  this._advanceThreshold();
}
