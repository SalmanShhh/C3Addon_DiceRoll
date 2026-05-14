export const config = {
  returnType: "number",
  description: "The current threshold value",
  params: [],
};

export const expose = false;

export default function () {
  return this._getCurrentThreshold();
}
