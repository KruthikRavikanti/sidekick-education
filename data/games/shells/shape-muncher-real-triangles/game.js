// Shape Muncher: The Real Ones. Skill 1.G.A.1-1.
// What makes a triangle: three straight sides, closed. Not its color, size or turn.
// Feeding the muncher an open or curvy look-alike is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "munch",
  title: "Shape Muncher: The Real Ones",
  emoji: "🦊",
  premise: "Careful! Some plates only look right. Feed the muncher the real ones.",
  outro: "Three straight sides, closed up. Color and size do not matter.",
  hint: "Count straight sides. Is it closed all the way round?",
  tag: "goes_by_the_look",
  rounds: [
    { eat: "tri", menu: ["tri", "open", "tri thin", "circ", "curvy", "tri small"], trap: [1] },
    { eat: "tri", menu: ["tri turn", "curvy", "tri thin", "sq", "open", "tri"], trap: [1, 2, 3, 6] },
    { eat: "sq", menu: ["sq", "rect", "sq turn", "sq small", "curvy", "hex", "tri"], trap: [1, 4] },
    { name: true, eat: "tri", menu: ["open", "tri thin turn", "tri small", "curvy", "tri", "sq turn", "tri turn", "rect"], trap: [1, 2, 3, 5, 7] },
    { alt: [{ name: true, eat: "tri", menu: ["tri thin", "open", "tri small turn", "curvy", "tri", "circ", "hex"], trap: [1, 2, 3, 5] }, { name: true, eat: "tri", menu: ["curvy", "tri turn", "open", "tri thin", "sq", "tri small", "rect thin"], trap: [1, 2, 4, 6] }, { name: true, eat: "sq", menu: ["sq turn", "rect", "sq small", "hex", "sq", "rect thin", "tri"], trap: [5] }] },
  ],
}));
