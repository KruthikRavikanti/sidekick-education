// Goo Run: More or Times. Skill 4.OA.A.2-3. "4 times as many" is not "4 more".
// The known slip: using the same operation for both.
Sidekick.game(Sidekick.shell({
  shell: "goorun",
  sky: "evening",
  ride: "balloons",
  title: "Goo Run: More or Times",
  emoji: "🎈",
  premise: "The balloon boat has just enough seats. Read the captain's order, then run for it!",
  outro: "Times as many copies the whole team. More only adds a few.",
  hint: "Times as many copies the whole team again and again. More adds just that many.",
  tag: "same_operation_for_both",
  rounds: [
    { start: 4, gates: [["×5", "+5"], ["+3", "×3"]], tags: ["5 times as many as 4", "3 more"], trap: [1, 0], ask: "There are 4 slimes. Get 5 times as many. Then get 3 more." },
    { start: 6, gates: [["+4", "×4"], ["×2", "+2"]], tags: ["4 more than 6", "2 times as many"], trap: [0, 1], ask: "There are 6 slimes. Get 4 more. Then get 2 times as many." },
    { start: 3, gates: [["×4", "+4"], ["+4", "×4"]], tags: ["4 times as many as 3", "4 more"], trap: [1, 0], ask: "There are 3 slimes. Get 4 times as many. Then get 4 more." },
    { start: 5, gates: [["+3", "×3"], ["×3", "+3"]], tags: ["3 more than 5", "3 times as many"], trap: [0, 1], ask: "There are 5 slimes. Get 3 more. Then get 3 times as many." },
    { alt: [
      { start: 7, gates: [["×2", "+2"], ["+5", "×5"]], tags: ["2 times as many as 7", "5 more"], trap: [1, 0], ask: "There are 7 slimes. Get 2 times as many. Then get 5 more." },
      { start: 4, gates: [["+6", "×6"], ["×3", "+3"]], tags: ["6 more than 4", "3 times as many"], trap: [0, 1], ask: "There are 4 slimes. Get 6 more. Then get 3 times as many." },
      { start: 2, gates: [["×9", "+9"], ["+4", "×4"]], tags: ["9 times as many as 2", "4 more"], trap: [1, 0], ask: "There are 2 slimes. Get 9 times as many. Then get 4 more." }
    ] }
  ],
}));
