export const config = {
  returnType: "number",
  description: "The current threshold tier",
  params: [],
};

export const expose = false;

export default function () {
  return this._thresholdTier;
}
