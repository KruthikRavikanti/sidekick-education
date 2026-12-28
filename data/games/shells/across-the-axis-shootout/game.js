// Across the Axis: Penalty Kicks. Skill 6.NS.C.8-2.
// The same content as the template game "Across the Axis", played through the shootout shell.
// Subtracting without accounting for crossing 0 is the known slip, so that answer is the one the keeper guards.
Sidekick.game(Sidekick.shell({
  shell: "shootout",
  title: "Across the Axis: Penalty Kicks",
  emoji: "⚽",
  premise: "Five penalty kicks. Find the distance between the two points, aim at it and beat the keeper.",
  outro: "Across an axis, add the two distances from 0. From −4 to 2 is 4 + 2 = 6.",
  hint: "How far is each point from the axis between them? Add the two.",
  tag: "subtracts_across_zero",
  sisters: [
    { q: "How far from (−4, 1) to (6, 1)?", ans: 10, trap: 2, line: [-4, 6], win: "Goal! 4 + 6 = 10 units.", teachMe: ["Both have y = 1. Only x changes, from −4 to 6.", "First go from −4 to 0. That is 4.", "Then from 0 to 6. That is 6 more. 4 + 6 = 10."] },
    { q: "How far from (3, −1) to (3, 2)?", ans: 3, trap: 1, line: [-1, 2], win: "Goal! 1 + 2 = 3 units.", teachMe: ["Both have x = 3. Only y changes, from −1 to 2.", "First go from −1 to 0. That is 1.", "Then from 0 to 2. That is 2 more. 1 + 2 = 3."] },
  ],
  rounds: [
    { q: "How far from (−4, 3) to (2, 3)?", ans: 6, trap: 2, why: "They are on opposite sides of 0. It is 4 to reach 0, then 2 more.", win: "Goal! 4 + 2 = 6 units." },
    { q: "How far from (1, −5) to (1, 3)?", ans: 8, trap: 2, why: "From −5 up to 0 is 5, then 3 more.", win: "Goal! 5 + 3 = 8 units." },
    { q: "How far from (−1, 6) to (4, 6)?", ans: 5, trap: 3, why: "It is 1 to reach 0, then 4 more.", win: "Goal! 1 + 4 = 5 units." },
    { q: "How far from (−2, −3) to (−2, 4)?", ans: 7, trap: 1, why: "From −3 up to 0 is 3, then 4 more.", win: "Goal! 3 + 4 = 7 units." },
    { alt: [{ q: "How far from (−6, 2) to (3, 2)?", ans: 9, trap: 3 }, { q: "How far from (4, −7) to (4, 5)?", ans: 12, trap: 2 }, { q: "How far from (−3, −1) to (8, −1)?", ans: 11, trap: 5 }] },
  ],
}));
