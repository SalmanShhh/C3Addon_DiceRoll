export const config = {
  listName: "Set goal",
  displayText: "Set goal to {0}",
  description: "Set the total that hit dice must add up to, and go back to level 1. The goal is shared by all pools.",
  params: [
    {
      id: "goal",
      name: "Goal",
      desc: "The total to reach",
      type: "number",
      initialValue: "6",
    },
  ],
};

export const expose = true;

export default function (goal) {
  this._setGoal(goal);
}
