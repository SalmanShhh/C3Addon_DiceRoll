export const config = {
  listName: "Create pool",
  displayText: "Create pool [b]{0}[/b] with dice [b]{1}[/b], hits on {2}",
  description: "Create a group of dice that are rolled together.",
  params: [
    {
      id: "name",
      name: "Name",
      desc: "A name for the pool. If a pool already has this name, it is replaced.",
      type: "string",
      autocompleteId: "salmanshh-diceroll-pool",
      initialValue: '"pool1"',
    },
    {
      id: "dice",
      name: "Dice",
      desc: 'Dice to use, such as "4d6" or "2d6 + 1d20"',
      type: "string",
      initialValue: '"6d6"',
    },
    {
      id: "targetValue",
      name: "Target value",
      desc: "The face that counts as a hit",
      type: "number",
      initialValue: "6",
    },
  ],
};

export const expose = true;

export default function (name, dice, targetValue) {
  const diceList = this._parseDice(dice);
  if (diceList) this._createPool(name, { dice: diceList, targetValue });
}
