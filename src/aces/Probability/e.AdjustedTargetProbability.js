export const config = {
  returnType: "number",
  description: "Target hit probability (0-1) adjusted for the current pity state: 1.0 at the hard cap, boosted during soft pity, base rate otherwise.",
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
  return this._getAdjustedTargetProbability(poolId);
}
