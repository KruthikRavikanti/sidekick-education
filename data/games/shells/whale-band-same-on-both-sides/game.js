// Whale Band: Same on Both Sides. Skill 1.OA.D.7-3. Equations with something to add on both sides.
// The known slip: writing the answer to 4 + 5 in the box, 4 + 5 = 9 + 3.
Sidekick.game(Sidekick.shell({
  shell: "whaleband",
  title: "Whale Band: Same on Both Sides",
  emoji: "🐸",
  premise: "Two frogs here, two frogs there. Both sides must pull the same, or it is bath time!",
  outro: "4 + 5 = 6 + 3. The equal sign means: the same on both sides.",
  hint: "Add the left side first. Then see what the right side still needs.",
  tag: "writes_the_total",
  sky: "candy",
  rounds: [
    { left: [[1, 5]], right: [[1, 3], [1, 0]], plus: true, trap: 5, story: "One frog on 5. Two frogs must pull the same!" },
    { left: [[1, 4], [1, 5]], right: [[1, 3], [1, 0]], plus: true, trap: 9, story: "4 and 5 against 3 and who? Help the last frog!" },
    { left: [[1, 8]], right: [[1, 0], [1, 2]], plus: true, trap: 10, story: "One frog on 8. Who helps the frog on 2?" },
    { left: [[1, 7], [1, 3]], right: [[1, 0], [1, 6]], plus: true, trap: 10, story: "7 and 3 against 6 and who? Help the last frog!" },
    { alt: [{ left: [[1, 6], [1, 4]], right: [[1, 0], [1, 2]], plus: true, trap: 10, story: "6 and 4 against 2 and who? Last frog!" }, { left: [[1, 2], [1, 7]], right: [[1, 5], [1, 0]], plus: true, trap: 9, story: "2 and 7 against 5 and who? Last frog!" }, { left: [[1, 5], [1, 3]], right: [[1, 0], [1, 7]], plus: true, trap: 8, story: "5 and 3 against 7 and who? Last frog!" }] },
  ],
}));
