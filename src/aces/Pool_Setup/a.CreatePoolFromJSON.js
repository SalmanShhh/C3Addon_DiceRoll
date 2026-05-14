export const config = {
  listName: "Setup: Create Pool From JSON",
  displayText: "Create pool from JSON {0}",
  description: "Creates a pool from a JSON definition",
  params: [
    {
      id: "json",
      name: "JSON",
      desc: "JSON pool definition",
      type: "string",
      initialValue: '"{}"',
    },
  ],
};

export const expose = true;

export default function (json) {
  try {
    const data = JSON.parse(json);
    this._createPool(data.id, data);
  } catch (e) {
    console.error("[FateCast] Invalid JSON in CreatePoolFromJSON:", e);
  }
}
