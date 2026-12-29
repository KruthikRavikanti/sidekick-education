// Star Mail: How Many Times?. Skill 8.EE.A.3-2. Comparing numbers in scientific notation, as multiples of powers of ten.
// The known slip: comparing only the first factor.
Sidekick.game(Sidekick.shell({
  shell: "starmail",
  title: "Star Mail: How Many Times?",
  emoji: "🪐",
  premise: "The space post measures worlds. Grow a tiny one until it fits the giant, and match engines before you compare.",
  outro: "Compare the engines first. Every engine is ten times more.",
  hint: "Count the tens between the two engines first. Then compare the front numbers.",
  tag: "compares_first_factor_only",
  rounds: [
    { kind: "times", small: ["Rock", 3, 3], big: ["Asteroid", 6, 5], trap: [2, 0] },
    { kind: "bigger", a: [3, 8], b: [9, 7] },
    { kind: "times", small: ["Moon", 2, 6], big: ["Star", 8, 9], trap: [4, 0] },
    { kind: "times", small: ["Planet", 6, 6], big: ["Red star", 3, 8], trap: [2, 2] },
    { alt: [{ kind: "bigger", a: [4, -5], b: [7, -6] }, { kind: "times", small: ["Dust", 2, -5], big: ["Ball", 6, -2], trap: [3, 0] }, { kind: "bigger", a: [2, 9], b: [8, 7] }] }
  ],
}));
