// Stair Castle: Build Your Own. Skill GA-2-PAR.4.1-1. Make a pattern that adds or takes away the same amount.
// The known slip: the step changes partway. Dot hops fine at first and then bumps her nose.
Sidekick.game(Sidekick.shell({
  shell: "staircastle",
  title: "Stair Castle: Build Your Own",
  emoji: "👷",
  premise: "You are the builder! Pick a step and use it every time, up or down. Will Dot make it?",
  outro: "Pick one step and keep it. That makes a pattern.",
  hint: "The next tower starts as a copy. Change it by your step.",
  tag: "step_changes_partway",
  sky: "mint",
  rounds: [
    { make: 3, n: 5, dir: "up" },
    { make: 20, n: 4, dir: "down" },
    { make: 4, to: 20, n: 5, hint: "Four steps to climb 16 bricks. Try one step size and see!" },
    { make: 21, to: 9, n: 5, hint: "Four steps down, 12 bricks in all. Try one step size and see!" },
    { alt: [{ make: 3, to: 23, n: 5 }, { make: 20, to: 8, n: 5 }, { make: 7, to: 15, n: 5 }] }
  ],
}));
