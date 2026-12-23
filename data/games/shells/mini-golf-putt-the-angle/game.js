// Mini Golf: Putt the Angle. Skill 4.MD.C.6-1.
// Making an angle on a protractor, played as turning a putter to an angle and putting at a hidden hole.
// Reading the wrong row of numbers (60 degrees putted at 120) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "golf",
  title: "Mini Golf: Putt the Angle",
  emoji: "⛳",
  premise: "The hole is hidden! Turn your putter to the angle and putt.",
  outro: "Start at 0. Turn until you reach the number.",
  hint: "Find 0 on the right. Count along the outside numbers.",
  tag: "reads_the_wrong_scale",
  rounds: [
    { aim: 60, trap: 120 },
    { aim: 40, trap: 140 },
    { aim: 120, trap: 60 },
    { aim: 150, trap: 30 },
    { alt: [{ aim: 30, trap: 150 }, { aim: 135, trap: 45 }, { aim: 75, trap: 105 }, { aim: 110, trap: 70 }, { aim: 20, trap: 160 }] },
  ],
}));
