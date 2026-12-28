// Expedition: String on the Map. Skill 5.NF.A.2-1. Word problems that add or take away fractions.
// The known slip: choosing the other operation.
Sidekick.game(Sidekick.shell({
  shell: "expedition",
  place: "tent",
  title: "Expedition: String on the Map",
  emoji: "🗺️",
  premise: "Real explorers measure a trail with string. Lay every part on the ruler, on or back, then walk it!",
  outro: "First ask: does this part go on, or back?",
  hint: "Ask what happens in the story. Does it get longer, or shorter?",
  tag: "wrong_operation",
  charms: ["🐐", "🦊", "🐰", "🐧", "🦔", "🐼"],
  rounds: [
    { walk: [[1, 2], ["+", 1, 4]],
      ask: "{1/2} mile to the lake. Then {1/4} mile more. How far in all?" },
    { drink: [[7, 8], ["-", 1, 2]],
      ask: "The flask has {7/8}\u00a0L. A friend drinks {1/2}\u00a0L. How much is left?" },
    { walk: [[3, 4], ["+", 2, 3]],
      ask: "We did {3/4} mile. {2/3} mile is still left. How long is the trail?",
      hint: "The whole trail is both parts together." },
    { walk: [[5, 6], ["-", 1, 2], ["+", 1, 3]],
      ask: "Up {5/6} mile. Back {1/2} for a lost hat. Then up {1/3}. How far up is that?",
      hint: "One string for each part. Back means: lay it over the string before." },
    { alt: [
      { walk: [[3, 4], ["+", 2, 3], ["-", 1, 2]],
        ask: "Up {3/4} mile. Up {2/3} more. Oops, back {1/2}. How far up is that?" },
      { walk: [[7, 8], ["-", 1, 2], ["+", 1, 4]],
        ask: "Up {7/8} mile. Slide back {1/2}. Then up {1/4}. How far up is that?" },
      { walk: [[1, 2], ["+", 2, 3], ["-", 1, 4]],
        ask: "Up {1/2} mile. Up {2/3} more. Back {1/4} for a snack. How far up is that?" }
    ] }
  ],
}));
