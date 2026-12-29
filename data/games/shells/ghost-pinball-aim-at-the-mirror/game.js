// Ghost Pinball: Aim at the Mirror. Skill 8.G.A.3-1. Coordinates after a reflection, and after a slide and a reflection.
// The known slip: changing the wrong coordinate, (3, 4) over the y-axis as (3, -4).
Sidekick.game(Sidekick.shell({
  shell: "ghostpin",
  title: "Ghost Pinball: Aim at the Mirror",
  emoji: "👻",
  premise: "A polite ghost is stuck in this pinball table. Bounce the ball off the mirror and light up his five letters.",
  outro: "Over the y-axis, x changes sign. Over the x-axis, y changes sign.",
  hints: ["The star goes just as far into the mirror as the letter is out of it.", "Which number does this mirror flip, x or y? The other one stays."],
  tag: "changes_the_wrong_coordinate",
  rounds: [
    { aim: [3, 4], ball: [6, -2], mirror: "y" },
    { aim: [4, 3], ball: [-6, 2], mirror: "x" },
    { aim: [-6, 1], slide: [2, 2], ball: [-2, -4], mirror: "y" },
    { aim: [-2, 4], ball: [-6, 1], mirror: "xy" },
    { alt: [
      { aim: [5, -3], slide: [-3, -1], ball: [6, 3], mirror: "y" },
      { aim: [1, -1], slide: [2, -3], ball: [-6, -2], mirror: "x" },
      { aim: [5, 1], slide: [-3, 3], ball: [6, -3], mirror: "y" }
    ] }
  ],
}));
