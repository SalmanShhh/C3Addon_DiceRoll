export const config = {
  returnType: "number",
  description: "The total that hit dice must add up to.",
  params: [],
};

export const expose = false;

export default function () {
  return this._getCurrentThreshold();
}
