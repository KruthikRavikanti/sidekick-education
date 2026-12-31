// High Tide: Half of What Still Stands. Skill 4.NF.A.2-3. A fraction is always a fraction of some whole, and here the whole gets smaller.
// The known slip: half, and then half of the rest, is everything.
Sidekick.game(Sidekick.shell({
  shell: "hightide",
  title: "High Tide: Half of What Still Stands",
  emoji: "🌊",
  premise: "The sea is hungry, and it eats the crabs' wall in two bites. Show the crabs where they stay dry!",
  outro: "Half of a big wall is a big bite. Half of a small wall is a small bite.",
  hint: "Wave 2 finds a shorter wall. Take the part of that wall only.",
  tag: "whole_shrank",
  rounds: [
    { tide: 8, eat: [2, 2], trap: 0 },
    { tide: 9, eat: [3, 3], trap: 3 },
    { small: 6, big: 12, eat: 2, hint: "How many blocks does the small wall have?" },
    { tide: 12, eat: [3, 2], trap: 2, each: 5, unit: "cm", ask: "A wall of 60 cm. Wave 1 eats {1/3}. Wave 2 eats {1/2} of what still stands." },
    { alt: [
      { tide: 12, eat: [2, 3], trap: 2 },
      { tide: 16, eat: [4, 4], trap: 8 },
      { tide: 12, eat: [3, 4], trap: 5 }
    ] }
  ],
  spares: [
    { tide: 12, eat: [4, 3], trap: 5 },
    { tide: 8, eat: [2, 2], trap: 0, each: 5, unit: "cm", ask: "A wall of 40 cm. Wave 1 eats {1/2}. Wave 2 eats {1/2} of what still stands." },
    { tide: 16, eat: [2, 4], trap: 4 },
    { tide: 10, eat: [2, 5], trap: 3 },
    { small: 4, big: 10, eat: 2, hint: "How many blocks does the small wall have?" },
    { small: 6, big: 9, eat: 3, hint: "How many blocks does the small wall have?" },
    { tide: 15, eat: [3, 5], trap: 7 }
  ],
}));
