export const config = {
  returnType: "number",
  description: "Live probability (0-1) of at least one die hitting the target, accounting for weights and any active soft pity boost.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to analyze (leave blank for the active pool)",
      type: "string",
    },
  ],
};

export const expose = false;

export default function (poolId) {
  return this._calculateTargetHitProbability(poolId);
}
