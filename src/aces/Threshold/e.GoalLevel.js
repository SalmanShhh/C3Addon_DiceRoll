export const config = {
  returnType: "number",
  description: "How many times the goal has been raised, starting at 1.",
  params: [],
};

export const expose = false;

export default function () {
  return this._thresholdTier + 1;
}
