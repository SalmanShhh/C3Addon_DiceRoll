export const config = {
  returnType: "number",
  description: "The current threshold value a qualifying total must reach to pass.",
  params: [],
};

export const expose = false;

export default function () {
  return this._getCurrentThreshold();
}
