// Tightrope Circus: Even Flags. Skill 2.MD.B.6-1. Place whole numbers on a number line with equal spaces. The known slip: numbers crowded together.
Sidekick.game(Sidekick.shell({
  shell: "tightrope",
  title: "Tightrope Circus: Even Flags",
  emoji: "🚩",
  premise: "Uneven flags make the rope wobble! Hang every number on its own spot.",
  outro: "On a number line all the spaces are the same.",
  hint: "Look at both ends of the rope. Then make every space the same.",
  tag: "spaces_are_not_equal",
  tent: "#5a2350",
  rounds: [
    { hang: [10, 20, 30], line: [0, 40] },
    { mark: 13, line: [0, 20], ticks: 1, hint: "Every small mark is 1. Start at 10 and count on." },
    { hang: [20, 40, 60, 80], line: [0, 100], hint: "Four flags make five spaces. Make them all the same." },
    { mark: 25, line: [0, 30], hint: "25 is halfway between 20 and 30." },
    { alt: [{ mark: 17, line: [0, 20], ticks: 1 }, { hang: [5, 10, 15], line: [0, 20] }, { mark: 35, line: [0, 50] }] }
  ],
}));
