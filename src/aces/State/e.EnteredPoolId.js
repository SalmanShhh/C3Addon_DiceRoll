export const config = {
  returnType: "string",
  description: "The ID of the pool that last fired a trigger",
  params: [],
};

export const expose = false;

export default function () {
  return this._getLastEnteredPoolId() || "";
}
