// Pearl Divers: Counting Rope. Skill K.CC.C.7-1. The number that comes later when you count is greater.
// The known slip: the number that is written bigger must be greater.
Sidekick.game(Sidekick.shell({
  shell: "pearldive",
  title: "Pearl Divers: Counting Rope",
  emoji: "🐡",
  premise: "Two puffer fish shout two numbers. Dive down the rope to the greater one. Do not trust the big fish!",
  outro: "The number you say later is greater.",
  hint: "Say both numbers. Which one do you say later when you count?",
  tag: "bigger_looking_numeral",
  sea: "deep",
  rounds: [
    { dive: [4, 7], big: 4, want: "greater", trap: 4 },
    { dive: [8, 3], big: 3, want: "greater", trap: 3 },
    { dive: [9, 6], big: 6, want: "less", trap: 9 },
    { dive: [5, 6], big: 5, want: "greater", trap: 5 },
    { alt: [
      { dive: [10, 8], big: 8, want: "greater", trap: 8 },
      { dive: [7, 9], big: 7, want: "greater", trap: 7 },
      { dive: [4, 5], big: 5, want: "less", trap: 5 }
    ] }
  ],
}));
