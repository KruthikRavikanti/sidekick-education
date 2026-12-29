// Honey Hive: Bring the Bees Home. Skill 1.NBT.C.4-1. A two-digit number and a one-digit number: ones go with the ones.
// The known slip: 34 + 5 = 84, the 5 is added to the tens.
Sidekick.game(Sidekick.shell({
  shell: "honeyhive",
  title: "Honey Hive: Bring the Bees Home",
  emoji: "🐝",
  sky: "meadow",
  premise: "Bedtime at the hive! Lead a line of sleepy bees home and give every one a bed.",
  outro: "Ones go with the ones. The tens can sleep on.",
  hint: "Single bees are ones. Which room is for ones?",
  tag: "adds_the_ones_to_the_tens",
  rounds: [
    { kind: "lead", n: 34, add: 5, ask: "34 bees are in bed. 5 more come home. How many now?" },
    { kind: "lead", n: 21, add: 6, ask: "21 bees snore. 6 more had late honey. How many now?" },
    { kind: "lead", n: 40, add: 3, ask: "40 bees dream. 3 more lost their pillows. How many now?" },
    { kind: "lead", n: 53, add: 4, ask: "53 bees hum. 4 more were out dancing. How many now?" },
    { alt: [
      { kind: "lead", n: 15, add: 4, ask: "15 bees are in bed. 4 more yawn outside. How many now?" },
      { kind: "lead", n: 32, add: 6, ask: "32 bees are in bed. 6 more yawn outside. How many now?" },
      { kind: "lead", n: 71, add: 2, ask: "71 bees are in bed. 2 more yawn outside. How many now?" }
    ] }
  ],
}));
