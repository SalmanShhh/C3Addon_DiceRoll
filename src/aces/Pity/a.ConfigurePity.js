export const config = {
  listName: "Configure Pity",
  displayText: "Configure pity for pool [b]{0}[/b]: enabled {1}, hard cap {2}, soft start {3}",
  description: "Enable or disable pity and set the hard/soft thresholds in one step. Soft start should be less than the hard cap.",
  params: [
    {
      id: "poolId",
      name: "Pool ID",
      desc: "The pool to configure (leave blank for the active pool)",
      type: "string",
      initialValue: '"pool1"',
    },
    {
      id: "enabled",
      name: "Enabled",
      desc: "Turn the pity system on or off for this pool",
      type: "boolean",
      initialValue: "true",
    },
    {
      id: "hardPityCap",
      name: "Hard Pity Cap",
      desc: "Consecutive misses that guarantee a hit",
      type: "number",
      initialValue: "10",
    },
    {
      id: "softPityStart",
      name: "Soft Pity Start",
      desc: "Consecutive misses at which the probability boost begins",
      type: "number",
      initialValue: "7",
    },
  ],
};

export const expose = true;

export default function (poolId, enabled, hardPityCap, softPityStart) {
  this._configurePity(poolId, enabled, hardPityCap, softPityStart);
}
