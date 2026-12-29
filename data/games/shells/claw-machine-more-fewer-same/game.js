// Claw Machine: More, Fewer, Same. Skill K.CC.C.6-3. Make a column that has more, fewer, or the same.
// The known slip: mixing up fewer and more.
Sidekick.game(Sidekick.shell({
  shell: "clawmachine",
  title: "Claw Machine: More, Fewer, Same",
  emoji: "🧸",
  premise: "Captain Pinch wants more ducks. No, fewer! Can the claw keep up?",
  outro: "More means some are left over. Fewer means not enough to go around.",
  hint: "Match them side by side. Who has no partner?",
  tag: "mixes_more_and_fewer",
  booth: "coral",
  rounds: [
    { want: "more", of: ["🧸", "bears", 4], my: ["🦆", "ducks", 3], trap: 2 },
    { want: "fewer", of: ["🐸", "frogs", 5], my: ["🐳", "whales", 6], trap: 7 },
    { want: "same", of: ["🐰", "bunnies", 6], my: ["🐢", "turtles", 3], trap: 7 },
    { want: "fewer", of: ["🚗", "cars", 3], my: ["🚀", "rockets", 5], trap: 4 },
    { alt: [
      { want: "fewer", of: ["🧸", "bears", 3], my: ["🦆", "ducks", 6], trap: 7 },
      { want: "same", of: ["🐳", "whales", 7], my: ["🐸", "frogs", 4], trap: 3 },
      { want: "fewer", of: ["🐱", "cats", 4], my: ["🧸", "bears", 7], trap: 6 },
    ] },
  ],
}));
