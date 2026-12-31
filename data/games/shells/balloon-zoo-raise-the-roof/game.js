// Balloon Zoo: Raise the Roof. Skill 5.NF.B.5-1. 5/4 is more than 1, so times 5/4 makes it bigger.
// The slip: times a fraction always makes it smaller.
Sidekick.game(Sidekick.shell({
  shell: "balloonzoo",
  sky: "day",
  title: "Balloon Zoo: Raise the Roof",
  emoji: "🎈",
  premise: "The pump will change every balloon animal. Get the zoo ready first, or it goes pop!",
  outro: "Times more than 1 makes it bigger. Times less than 1 makes it smaller.",
  hint: "Is the pump number more than 1 or less than 1?",
  tag: "a_fraction_always_makes_smaller",
  rounds: [
    { roof: [5, 4], ask: "Gigi is 4 puffs tall. The pump says × {5/4}. Where does the roof go?" },
    { snake: 20, by: [3, 2], ask: "Sid is 20 long. The pump says × {3/2}. Where will his nose be?" },
    { parade: [[5, 4], [3, 5], [4, 4]], trap: [1, 0, 2], ask: "All the same size now! Who will be small, and who big?" },
    { snake: 40, by: [3, 5], tag: "times_always_makes_bigger", ask: "Sid is 40 long. The pump says × {3/5}. Where will his nose be?" },
    { alt: [
      { parade: [[6, 5], [1, 2], [3, 3], [3, 2]], trap: [1, 0, 3, 2], ask: "4 pups, all the same size now. Who will be small, and who big?" },
      { parade: [[5, 5], [7, 6], [2, 3], [5, 3]], trap: [2, 1, 3, 0], ask: "4 new pups, all the same size now. Who will be small, and who big?" },
      { parade: [[3, 4], [7, 5], [2, 5], [6, 6]], trap: [2, 0, 1, 3], ask: "4 loud pups, all the same size now. Who will be small, and who big?" }
    ] }
  ],
  spares: [
    { roof: [8, 5], ask: "5 puffs tall. The pump says × {8/5}. Where does the roof go?" },
    { snake: 24, by: [5, 8], tag: "times_always_makes_bigger", ask: "Sid is 24 long. The pump says × {5/8}. Where will his nose be?" },
    { roof: [4, 3], ask: "3 puffs tall. The pump says × {4/3}. Where does the roof go?" },
    { roof: [7, 6], ask: "6 puffs tall. The pump says × {7/6}. Where does the roof go?" },
    { snake: 30, by: [5, 3], ask: "Sid is 30 long. The pump says × {5/3}. Where will his nose be?" },
    { snake: 40, by: [6, 5], ask: "Sid is 40 long. The pump says × {6/5}. Where will his nose be?" },
    { parade: [[8, 8], [4, 3], [1, 2]], trap: [2, 1, 0], ask: "3 pups, all the same size now! Who will be small, and who big?" },
    { parade: [[2, 3], [2, 2], [8, 5]], trap: [0, 2, 1], ask: "3 new pups, all the same size now! Who will be small, and who big?" }
  ],
}));
