export const config = {
  returnType: "string",
  description: "The ID of the pool whose roll or reroll most recently fired a trigger.",
  params: [],
};

export const expose = false;

export default function () {
  return this._getLastEnteredPoolId() || "";
}
