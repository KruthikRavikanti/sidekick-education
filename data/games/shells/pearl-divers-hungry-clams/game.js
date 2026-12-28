// Pearl Divers: Hungry Clams. Skill K.CC.A.3-3. Match a number to a group of things, and 0 to an empty one.
// The known slip: thinking an empty group has no number.
Sidekick.game(Sidekick.shell({
  shell: "pearldive",
  title: "Pearl Divers: Hungry Clams",
  emoji: "🐚",
  premise: "Each clam wants just as many pearls as its number says. And 0 wants none at all!",
  outro: "0 is a number too. It means none.",
  hint: "Read the number. Count as you go. 0 means leave it empty.",
  tag: "zero_is_not_a_number",
  sea: "reef",
  rounds: [
    { fill: [3, 0], trap: [3, 1] },
    { tag: [4, 0, 6], also: [1], trap: [4, 1, 6] },
    { fill: [5, 0, 8], trap: [5, 1, 8] },
    { tag: [9, 7, 0], also: [1, 10], trap: [9, 7, 1] },
    { alt: [
      { fill: [6, 0, 9], trap: [6, 1, 9] },
      { fill: [0, 7, 4], trap: [1, 7, 4] },
      { fill: [8, 2, 0], trap: [8, 2, 1] }
    ] }
  ],
}));
