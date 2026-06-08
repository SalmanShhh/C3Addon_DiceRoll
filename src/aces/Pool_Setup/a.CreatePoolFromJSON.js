export const config = {
  listName: "Create Pool (from JSON)",
  displayText: "Create pool from JSON {0}",
  description: "Create a pool from a JSON definition. Supports mixed-face dice and per-pool pity settings. The JSON must include an \"id\".",
  params: [
    {
      id: "json",
      name: "JSON",
      desc: 'Pool definition, e.g. {"id":"boss","dice":[6,6,10,20],"targetValue":10}',
      type: "string",
      initialValue: '"{}"',
    },
  ],
};

export const expose = true;

export default function (json) {
  try {
    const data = JSON.parse(json);
    if (!data.id) {
      console.error("[DiceRoll] CreatePoolFromJSON: missing required \"id\" field");
      return;
    }
    this._createPool(data.id, data);
  } catch (e) {
    console.error("[DiceRoll] Invalid JSON in CreatePoolFromJSON:", e);
  }
}
