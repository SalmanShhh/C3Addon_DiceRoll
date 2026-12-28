export const config = {
  returnType: "string",
  description: "Name of the pool that triggered the event, or of the last pool rolled.",
  params: [],
};

export const expose = false;

export default function () {
  return this._resolvePoolId("") ?? "";
}
