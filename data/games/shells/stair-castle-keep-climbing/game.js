// Stair Castle: Keep Climbing. Skill GA-1-PAR.3.2-2. Skip counting, forward and backward, with the same step.
// The known slip: the step gets lost and the count goes on by ones, 16 and 17 after 15.
Sidekick.game(Sidekick.shell({
  shell: "staircastle",
  title: "Stair Castle: Keep Climbing",
  emoji: "🧱",
  premise: "The stairs stop too soon! Build the next towers so Dot can keep hopping, up or down.",
  outro: "Keep the same step, up or down.",
  hint: "How big was the last step? Use the same brick again.",
  tag: "switched_to_ones",
  sky: "blue",
  rounds: [
    { skip: [5, 10, 15], n: 2 },
    { skip: [10, 20, 30], n: 2 },
    { skip: [50, 40, 30], n: 2, hint: "These stairs go down. How big is the piece that goes away?" },
    { skip: [2, 4, 6], n: 3 },
    { alt: [{ skip: [25, 20, 15], n: 2 }, { skip: [12, 14, 16], n: 2 }, { skip: [60, 50, 40], n: 3 }] }
  ],
}));
