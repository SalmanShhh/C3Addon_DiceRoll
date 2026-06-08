export const config = {
  returnType: "number",
  description: "The current threshold tier (escalating-tier mode). Starts at 0.",
  params: [],
};

export const expose = false;

export default function () {
  return this._thresholdTier;
}
