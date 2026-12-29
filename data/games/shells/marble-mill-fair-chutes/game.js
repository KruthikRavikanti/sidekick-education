// Marble Mill: Fair Chutes. Skill 5.NF.B.4-1. 2/3 of 12: 3 fair chutes of 4, 2 doors open, 8 marbles.
// The known slip: 12 x 2 and stop, 12 x 3 divided by 2 = 18, or only one part.
Sidekick.game(Sidekick.shell({
  shell: "marblemill", sky: "mint",
  title: "Marble Mill: Fair Chutes",
  emoji: "🔨",
  premise: "Build a marble machine! Drop in a sorter and open the doors. Which cup will be just full?",
  outro: "2 thirds of 12 means 3 fair parts, then take 2 of them.",
  hint: "The bottom number says how many chutes. The top says how many doors.",
  tag: "multiplies_only_the_top",
  rounds: [
    { of: [2, 3], n: 12, cups: [4, 8, 18], trap: 18 },
    { of: [3, 4], n: 20, cups: [15, 5, 12], trap: 5 },
    { fill: 9, n: 12, build: [[3, 4]], slip: [[2, 3]], hint: "How many marbles land in each of 4 chutes?" },
    { of: [2, 5], n: 20, cups: [4, 10, 8], trap: 4 },
    { alt: [{ of: [5, 6], n: 18, cups: [15, 3, 12], trap: 3 }, { of: [3, 5], n: 20, cups: [4, 12, 15], trap: 4 }, { of: [3, 4], n: 24, cups: [6, 8, 18], trap: 6 }] },
  ],
}));
