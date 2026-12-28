// Goo Run: Pick the Gate. Skill 3.OA.D.8-1. Two-step stories: choose the operation for each step.
// The known slip: doing one step and stopping.
Sidekick.game(Sidekick.shell({
  shell: "goorun",
  title: "Goo Run: Pick the Gate",
  emoji: "🏃",
  premise: "You know this game from the ads. This one is real! Run the slimes through the right gates to the bus.",
  outro: "Some stories have two parts. Do the first, then the next.",
  hint: "What happens first in the story? And what happens after that?",
  tag: "stops_after_one_step",
  rounds: [
    { start: 6, gates: [["×4", "+4"], ["−5", "+5"]], tags: ["4 packs of 6", "5 stop for pizza"], trap: [0], ask: "4 packs of 6 slimes run. 5 stop for pizza. How many reach the bus?" },
    { start: 8, gates: [["×3", "+3"], ["−4", "+4"]], tags: ["3 rows of 8", "4 fall asleep"], trap: [0], ask: "3 rows of 8 slimes set off. 4 fall asleep. How many reach the bus?" },
    { start: 18, gates: [["÷3", "−3"], ["+4", "×4"]], tags: ["18 make 3 fair teams", "4 friends join"], trap: [0], ask: "18 slimes make 3 fair teams. 4 friends join your team. How many now?" },
    { start: 5, gates: [["+4", "×4"], ["×3", "+3"]], tags: ["4 more join 5", "each one splits into 3"], trap: [0], ask: "5 slimes run and 4 more join. Then every slime splits into 3! How many?" },
    { alt: [
      { start: 9, gates: [["×2", "+2"], ["−6", "+6"]], tags: ["2 teams of 9", "6 go home for a nap"], trap: [0], ask: "2 teams of 9 slimes start. 6 go home for a nap. How many reach the bus?" },
      { start: 24, gates: [["÷4", "−4"], ["+5", "−5"]], tags: ["24 make 4 fair teams", "5 friends join"], trap: [0], ask: "24 slimes make 4 fair teams. 5 friends join your team. How many now?" },
      { start: 7, gates: [["+5", "×5"], ["×2", "+2"]], tags: ["5 more join 7", "each one splits into 2"], trap: [0], ask: "7 slimes run and 5 more join. Then every slime splits into 2! How many?" }
    ] }
  ],
}));
