// Toy Skyline: Show the Mayor. Skill 2.NBT.B.9-1. Explain a way of adding or taking away with tens and ones.
// The known slip: "I just did it", with tens treated like ones.
Sidekick.game(Sidekick.shell({
  shell: "toyskyline",
  title: "Toy Skyline: Show the Mayor",
  emoji: "🏗",
  premise: "Mayor Duck asks: how does it work? Do not tell him. Show him with the crane!",
  outro: "Tens go with tens. Ones go with ones. That is why it works.",
  hint: "Count the rows of both houses. Then count the bricks of both houses.",
  tag: "treats_tens_like_ones",
  time: "night",
  rounds: [
    { tell: [24, 35], trap: 14 },
    { tell: [46, 37], trap: 20 },
    { less: [85, 30], trap: 82, teach: 1 },
    { same: [62, 5], trap: 52, teach: 1 },
    { alt: [{ tell: [58, 26], trap: 21 }, { tell: [37, 45], trap: 19 }, { tell: [29, 54], trap: 20 }] }
  ],
}));
