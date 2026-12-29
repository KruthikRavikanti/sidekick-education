// Mystery Machine: Build the Rule. Skill 6.EE.C.9-2.
// Writing the rule that relates two quantities: after feeding the machine and reading its board, the child builds a second machine that does the same, with pipes that split (times) and a tube of extras (plus). One part in rounds 1 and 2, both from round 3 on.
// The known slip: building a rule that fits only the first row of the table
Sidekick.game(Sidekick.shell({
  shell: "machine",
  title: "Mystery Machine: Build the Rule",
  emoji: "🤖",
  premise: "Feed Gulp and read the board. Then build a machine that does the same!",
  outro: "A rule can have two parts: times, then plus.",
  hint: "How much does the output grow when the input grows by 1? That is the times part.",
  tag: "one_step_rule",
  rounds: [
    { rule: [2, 0], feeds: [1, 2, 3, 5], find: "rule", trap: [1, 1] },
    { rule: [1, 3], feeds: [1, 2, 3, 5], find: "rule", trap: [4, 0] },
    { rule: [3, 1], feeds: [1, 2, 3, 4], find: "rule", trap: [4, 0] },
    { rule: [2, 3], feeds: [1, 2, 3, 4], find: "rule", trap: [5, 0] },
    { alt: [{ rule: [4, 2], feeds: [1, 2, 3, 4], find: "rule", trap: [6, 0] }, { rule: [5, 1], feeds: [1, 2, 3, 4], find: "rule", trap: [6, 0] }, { rule: [3, 4], feeds: [1, 2, 3, 4], find: "rule", trap: [7, 0] }, { rule: [2, 6], feeds: [1, 2, 3, 4], find: "rule", trap: [8, 0] }] },
  ],
}));
