// One Take: First Positions. Skill 8.F.A.2-2. The starting value is what a rule, a table, a story or a graph says at x = 0.
// The known slip: taking the rate for the starting value.
Sidekick.game(Sidekick.shell({
  shell: "onetake",
  title: "One Take: First Positions",
  emoji: "🎬",
  premise: "Two actors, two scripts written in different ways. Put both on their first mark, then roll.",
  outro: "The start is the value at 0. The speed is what happens after that.",
  hint: "Ask each script the same thing: where is the lift at second 0?",
  tag: "rate_taken_for_start",
  rounds: [
    { marks: [[3, 1], [4, 2]], as: ["rule", "table"], t: 2 },
    { marks: [[2, 4], [1, 6]], as: ["rule", "words"], words: [null, ["Basil waits on floor 6.", "Then he goes up", "1 floor each second."]], t: 3, ask: "Basil only talks in sentences. Where does each one start?" },
    { marks: [[-1, 9], [1, 3]], as: ["rule", "graph"], t: 4, ask: "Basil drew his script this time. Where does each one start?" },
    { marks: [[4, 0], [2, 3]], as: ["rule", "table"], rows: [null, [1, 2, 3]], t: 2, ask: "The first page is missing. Where does each one start?", why: "The table starts at second 1. Step back once to find second 0." },
    { alt: [
      { marks: [[2, 5], [-2, 8]], as: ["table", "rule"], rows: [[1, 2], null], t: 2 },
      { marks: [[-3, 7], [2, 4]], as: ["words", "rule"], words: [["Olive starts on floor 7", "and goes down", "3 floors each second."], null], t: 2 },
      { marks: [[1, 2], [3, 1]], as: ["graph", "table"], rows: [null, [1, 2, 3]], t: 3 }
    ] }
  ]
}));
