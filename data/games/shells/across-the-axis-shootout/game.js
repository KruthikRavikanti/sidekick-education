// Across the Axis: Penalty Kicks. Skill 6.NS.C.8-2.
// The child paces the kick with a pair of boots: from the ball to 0, then on to where the goal pops up.
// Subtracting without accounting for crossing 0 is the known slip, so that is the spot where the keeper waits.
Sidekick.game(Sidekick.shell({
  shell: "shootout",
  title: "Across the Axis: Penalty Kicks",
  emoji: "⚽",
  premise: "A night game, lots of fog, and a goal that pops up out of the grass. Walk the distance, then kick it that far.",
  outro: "Two points on different sides of 0: add their distances from 0. From −4 to 2 is 4 + 2 = 6.",
  hint: "How far is the ball from the 0 line? And how far past it is the goal?",
  tag: "subtracts_across_zero",
  sisters: [
    { from: [-5, 2], to: [1, 2] },
    { from: [2, -2], to: [2, 4] },
  ],
  rounds: [
    { from: [-4, 3], to: [2, 3], why: "The goal is on the other side of 0. Walk 4 to reach 0, then 2 more.", win: "Goal! 4 paces to 0, then 2 more. 4 + 2 = 6." },
    { from: [1, -5], to: [1, 3], why: "From −5 up to 0 is 5. Then it is 3 more.", win: "Goal! 5 paces to 0, then 3 more. 5 + 3 = 8." },
    { from: [-1, 6], to: [4, 6], why: "It is 1 pace to 0. Then it is 4 more.", win: "Goal! 1 pace to 0, then 4 more. 1 + 4 = 5." },
    { from: [2, -3], to: [7, -3], hint: "Is 0 between the two points this time?", why: "2 and 7 are on the same side of 0. The kick never gets near 0.", win: "Goal! Both are on one side of 0, so 7 − 2 = 5." },
    { alt: [{ from: [-6, 2], to: [3, 2] }, { from: [4, -7], to: [4, 5] }, { from: [-3, -1], to: [8, -1] }] },
  ],
}));
