// Mini Golf: Putt the Angle. Skill 4.MD.C.6-1.
// Making an angle on a protractor, played as turning a golf club open from 0 and putting. The ball really rolls and bounces,
// so only the right angle gets there. Reading the wrong row of numbers (60 degrees putted at 120) is the known slip: it lands next door.
Sidekick.game(Sidekick.shell({
  shell: "golf",
  title: "Mini Golf: Putt the Angle",
  emoji: "⛳",
  premise: "Turn your club to the angle and putt. The ball bounces off everything!",
  outro: "Start at 0. Turn until you reach the number.",
  hint: "Find 0 on the right. Count along the outside numbers.",
  tag: "reads_the_wrong_scale",
  rounds: [
    { hole: "hills", aim: 60, trap: 120 },
    { hole: "bank", aim: 40, trap: 140 },
    { hole: "mill", aim: 120, trap: 60 },
    { hole: "zigzag", aim: 150, trap: 30 },
    { alt: [{ hole: "bank", aim: 135, trap: 45 }, { hole: "zigzag", aim: 30, trap: 150 }, { hole: "bank", aim: 35, trap: 145 }, { hole: "bank", aim: 25, trap: 155 }, { hole: "zigzag", aim: 145, trap: 35 }] },
  ],
}));
