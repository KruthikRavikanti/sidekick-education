// Shape Muncher: Big and Small. Skill K.G.A.2-1.
// A shape keeps its name at any size: feed the muncher every one that matches its bib.
// Leaving the tiny ones (a tiny triangle is "not a triangle") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "munch",
  title: "Shape Muncher: Big and Small",
  emoji: "🦖",
  premise: "The muncher eats just one shape. Feed it every one, big or tiny!",
  outro: "A tiny triangle is still a triangle.",
  hint: "Look at the bib. Find every shape like it. Tiny ones count too!",
  tag: "only_the_big_one",
  rounds: [
    { eat: "tri", menu: ["tri", "sq", "tri small", "circ", "rect", "tri small"], trap: [1] },
    { eat: "circ", menu: ["circ small", "sq", "circ", "tri", "circ small", "hex"], trap: [3] },
    { eat: "sq", menu: ["sq", "rect", "sq small", "tri small", "circ", "sq small", "hex"], trap: [1] },
    { name: true, eat: "tri", menu: ["tri small", "circ small", "tri", "sq small", "tri thin", "rect", "tri small", "hex"], trap: [3] },
    { alt: [{ name: true, eat: "hex", menu: ["hex", "circ", "hex small", "sq", "hex small", "tri", "circ small"], trap: [1] }, { name: true, eat: "tri", menu: ["sq small", "tri small", "tri", "circ", "tri small", "rect", "tri thin"], trap: [3] }, { name: true, eat: "circ", menu: ["circ", "hex small", "circ small", "sq", "circ small", "tri small", "hex"], trap: [1] }, { name: true, eat: "sq", menu: ["rect", "sq small", "sq", "tri", "sq small", "circ small", "hex small"], trap: [3] }] },
  ],
}));
