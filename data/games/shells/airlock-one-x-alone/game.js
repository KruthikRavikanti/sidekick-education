// Airlock: One x Alone. Skill 6.EE.B.7-2. Undo times with share, and undo share with copy.
// The known slip: 4x = 36, take away 4, get 32. The four canisters are still in the chamber.
Sidekick.game(Sidekick.shell({
  shell: "airlock",
  title: "Airlock: One x Alone",
  emoji: "🧑‍🚀",
  view: "blue",
  premise: "The hatch only opens when one x is alone. Whatever you do to one chamber happens to the other.",
  outro: "4x means 4 times x. Undo times by sharing, on both sides.",
  hint: "What is happening to x? Do the opposite on both sides.",
  tag: "subtracts_the_coefficient",
  rounds: [
    { share: "3x = 12", slip: "− 3", hint: "3 canisters, 12 air. Share both into 3 rows." },
    { share: "4x = 36", slip: "− 4", hint: "How many rows give every row exactly one canister?" },
    { share: "x/5 = 7", slip: "÷ 5", hint: "You only have a piece of x. How many pieces make a whole one?" },
    { share: "4x = 10", slip: "− 4", hint: "Share both into 4 rows. A row can hold half an air ball." },
    { alt: [
      { share: "6x = 54", slip: "− 6" },
      { share: "x/3 = 8", slip: "+ 3" },
      { share: "8x = 20", slip: "− 8" }
    ] }
  ],
}));
