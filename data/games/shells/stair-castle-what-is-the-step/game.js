// Stair Castle: What Is the Step?. Skill GA-1-PAR.3.2-1. A pattern can grow or shrink by the same amount each time.
// The known slip: it is just numbers, or it goes up by one. Dot bumps into the next tower.
Sidekick.game(Sidekick.shell({
  shell: "staircastle",
  title: "Stair Castle: What Is the Step?",
  emoji: "🏰",
  premise: "Dot is too little to fly, so she needs stairs! Find the step that fits every tower.",
  outro: "Look at one step. Is every step the same?",
  hint: "Count the new bricks from one tower to the next.",
  tag: "step_not_measured",
  sky: "peach",
  rounds: [
    { step: [2, 4, 6, 8] },
    { step: [5, 10, 15, 20] },
    { step: [30, 25, 20, 15], hint: "The towers get shorter. How many bricks went away?" },
    { step: [9, 8, 7, 6], hint: "The towers get shorter. How many bricks went away?" },
    { alt: [{ step: [10, 20, 30, 40] }, { step: [12, 10, 8, 6] }, { step: [3, 5, 7, 9] }] }
  ],
}));
