// Camp Sticks: Toast Every Corner. Skill K.G.B.4-1. Count the sides and corners of a shape, each one just once.
// The known slip: counting the same corner twice.
Sidekick.game(Sidekick.shell({
  shell: "campsticks",
  title: "Camp Sticks: Toast Every Corner",
  emoji: "🔥",
  premise: "Every corner needs one marshmallow. Every side needs one stick. How many should we bring?",
  kind: "toast",
  outro: "Touch and count each corner one time.",
  hint: "Touch every corner one time. Each one glows. How many glow?",
  tag: "counts_one_twice",
  rounds: [
    { shape: "triangle", of: "corners" },
    { shape: "rectangle", of: "sides" },
    { shape: "hexagon", of: "corners" },
    { shape: "circle", of: "corners", start: 3, trap: 1, hint: "A corner is a sharp point. Can you find one?" },
    { alt: [
      { shape: "square", of: "both" },
      { shape: "down", of: "both" },
      { shape: "hexagon", of: "sides" }
    ] }
  ],
}));
