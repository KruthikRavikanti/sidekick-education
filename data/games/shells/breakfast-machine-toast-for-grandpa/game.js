// Breakfast Machine: Toast for Grandpa. Skill 4.OA.A.3-1. Stories with more than one step, told with the parts of a machine.
// The known slip: another operation in one of the steps (15 a week for 8 weeks, 45 spent: 165).
Sidekick.game(Sidekick.shell({
  shell: "breakfastmachine",
  title: "Breakfast Machine: Toast for Grandpa",
  emoji: "🍳",
  premise: "Build the machine the way the story goes. Then put the plate where the toast will land!",
  outro: "One step at a time: what happens first, and what happens then?",
  hint: "What happens first in the story? And what happens to that amount next?",
  tag: "wrong_math_for_the_story",
  rounds: [
    { start: 12, parts: [["copy", 5], ["cat", 20]], extra: [["drop", 20], ["drop", 5]], trap: [["copy", 5], ["drop", 20]], ask: "5 boxes with 12 eggs each. Muffin eats 20 eggs. How many are left?" },
    { start: 60, parts: [["split", 4], ["drop", 8]], extra: [["cat", 4], ["cat", 8]], trap: [["cat", 4], ["drop", 8]], ask: "4 tables share 60 eggs. Then 8 more roll to yours. How many now?" },
    { start: 20, parts: [["copy", 5], ["cats", 3, 15]], extra: [["hens", 3, 15], ["drop", 5]], trap: [["copy", 5], ["hens", 3, 15]], ask: "5 bags hold 20 eggs each. 3 cats get 15 each. How many are left?" },
    { start: 15, parts: [["drop", 5], ["copy", 4]], extra: [["drop", 4], ["cat", 5]], trap: [["drop", 5], ["drop", 4]], fix: true, hint: "Read it step by step. Which of the two parts is not in the story?", ask: "4 trays. Each has 15 white eggs and 5 brown ones. How many in all?" },
    { alt: [
      { start: 15, parts: [["copy", 8], ["cat", 45]], extra: [["drop", 45], ["drop", 8]], trap: [["copy", 8], ["drop", 45]], ask: "15 eggs a day for 8 days. 45 get eaten. How many are left?" },
      { start: 25, parts: [["copy", 4], ["cats", 5, 14]], extra: [["hens", 5, 14], ["drop", 4]], trap: [["copy", 4], ["hens", 5, 14]], ask: "4 crates hold 25 eggs each. 5 cats get 14 each. How many are left?" },
      { start: 96, parts: [["split", 6], ["drop", 9]], extra: [["cat", 6], ["cat", 9]], trap: [["cat", 6], ["drop", 9]], ask: "6 tables share 96 eggs. Then 9 more roll to yours. How many now?" }
    ] }
  ],
  spares: [
    { start: 15, parts: [["copy", 6], ["cat", 30]], extra: [["drop", 30], ["drop", 6]], trap: [["copy", 6], ["drop", 30]], ask: "6 boxes with 15 eggs each. Muffin eats 30 eggs. How many are left?" },
    { start: 16, parts: [["copy", 4], ["cat", 12]], extra: [["drop", 12], ["drop", 4]], trap: [["copy", 4], ["drop", 12]], ask: "16 eggs a day for 4 days. Muffin steals 12. How many stay?" },
    { start: 72, parts: [["split", 6], ["drop", 9]], extra: [["cat", 6], ["cat", 9]], trap: [["cat", 6], ["drop", 9]], ask: "6 tables share 72 eggs. Then 9 more roll to yours. How many now?" },
    { start: 50, parts: [["split", 5], ["drop", 7]], extra: [["cat", 5], ["cat", 7]], trap: [["cat", 5], ["drop", 7]], ask: "50 eggs go into 5 equal bowls. 7 more go in one. How many in it?" },
    { start: 25, parts: [["copy", 4], ["cats", 2, 15]], extra: [["hens", 2, 15], ["drop", 4]], trap: [["copy", 4], ["hens", 2, 15]], ask: "4 crates hold 25 eggs each. 2 cats get 15 each. How many are left?" },
    { start: 12, parts: [["copy", 6], ["cats", 3, 10]], extra: [["hens", 3, 10], ["drop", 6]], trap: [["copy", 6], ["hens", 3, 10]], ask: "6 bags hold 12 eggs each. 3 cats get 10 each. How many are left?" },
    { start: 12, parts: [["drop", 6], ["copy", 3]], extra: [["drop", 3], ["cat", 6]], trap: [["drop", 6], ["drop", 3]], fix: true, hint: "Read it step by step. Which of the two parts is not in the story?", ask: "3 trays. Each has 12 white eggs and 6 brown ones. How many in all?" },
    { start: 20, parts: [["drop", 4], ["copy", 5]], extra: [["drop", 5], ["cat", 4]], trap: [["drop", 4], ["drop", 5]], ask: "Each nest has 20 big eggs and 4 small ones. How many are in 5 nests?" }
  ],
}));
