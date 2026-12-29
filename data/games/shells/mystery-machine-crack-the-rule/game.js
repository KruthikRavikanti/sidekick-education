// Mystery Machine: Crack the Rule. Skill 4.OA.C.5-3.
// Input-output tables: Gulp the machine follows a hidden rule. Feed it cups of beans, read the board, then pull out one lily pad for everybody who will jump out.
// The known slip: adding the same amount where the rule multiplies
Sidekick.game(Sidekick.shell({
  shell: "machine",
  title: "Mystery Machine: Crack the Rule",
  emoji: "🏭",
  premise: "Gulp eats beans, and little friends jump out. How many? It always follows one rule!",
  outro: "Feed, look, find the rule, then use it.",
  hint: "Feed it 1, then 2. How many more come out each time?",
  tag: "adds_where_it_multiplies",
  rounds: [
    { rule: [2, 0], feeds: [1, 2, 3, 5], q: 6, trap: 11 },
    { rule: [1, 4], feeds: [1, 2, 3, 10], q: 7, trap: 28 },
    { rule: [3, 0], feeds: [1, 2, 4, 5], q: 6, trap: 16 },
    { rule: [2, 1], feeds: [1, 2, 3, 4], q: 10, trap: 20 },
    { alt: [{ rule: [5, 0], feeds: [1, 2, 3, 4], q: 7, trap: 23 }, { rule: [3, 2], feeds: [1, 2, 3, 5], q: 10, trap: 30 }, { rule: [4, 1], feeds: [1, 2, 3, 5], q: 6, trap: 24 }, { rule: [2, 5], feeds: [1, 2, 3, 4], q: 8, trap: 16 }] },
  ],
}));
