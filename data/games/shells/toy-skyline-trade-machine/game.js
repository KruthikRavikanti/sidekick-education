// Toy Skyline: The Trade Machine. Skill 2.NBT.B.7-3. Show the work with blocks: what the little 1 stands for.
// The known slip: "put a 1 on top", without knowing it is a row of ten (or a floor of a hundred).
Sidekick.game(Sidekick.shell({
  shell: "toyskyline",
  title: "Toy Skyline: The Trade Machine",
  emoji: "⚙",
  premise: "Ten bricks go in, one row comes out. Burp! Find out what the little 1 really is.",
  outro: "The little 1 on top is one ten, or one hundred. It is a trade, not magic.",
  hint: "Ten bricks are as long as one row. The machine swaps them, both ways.",
  tag: "cannot_say_what_the_one_is",
  time: "dusk",
  rounds: [
    { trade: [128, 145] },
    { trade: [245, 178] },
    { sell: [231, 113], teach: 1 },
    { sell: [200, 103] },
    { alt: [{ sell: [310, 124] }, { sell: [402, 113] }, { sell: [320, 131] }] }
  ],
}));
