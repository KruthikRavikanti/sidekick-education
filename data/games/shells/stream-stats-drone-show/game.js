// Stream Stats: Drone Show. Skill 6.EE.C.9-3. The rule, the table and the graph say the same thing.
// The known slip: a table that is right and a graph that has nothing to do with it, or heights that just go up by one step.
Sidekick.game(Sidekick.shell({
  shell: "streamstats",
  title: "Stream Stats: Drone Show",
  emoji: "🎆",
  premise: "Tonight the stream ends with a drone show. One rule tells every drone where to fly.",
  outro: "The rule, the table and the line are one story told three ways.",
  hint: "Put the input into the rule. The answer is how high the drone flies.",
  tag: "treats_forms_as_unrelated",
  show: "drones",
  rounds: [
    { rule: ["p", "h", 9], give: "rule", step: 3, trap: [0, 9, 12, 15], ask: "Pay is p = 9h. Fly each drone to its pay.", hint: "When h is 2, p is 9 × 2." },
    { rule: ["p", "h", 5], give: "table", step: 5, trap: [0, 5, 5, 5], ask: "Each lemonade is $5 and the table is done. Fly the drones to match.", hint: "The number under a drone is its height." },
    { rule: ["d", "t", 6], give: "graph", trap: 12, ask: "A turtle on a skateboard. Find its rule from the parked drones: d\u00a0=\u00a0?\u00a0×\u00a0t", hint: "How much higher is each drone than the one before it?" },
    { rule: ["c", "b", 4], xs: [2, 4, 6, 8], give: "rule", step: 4, trap: [4, 8, 12, 16], ask: "Every book costs $4, so c = 4b. Now b goes 2, 4, 6, 8.", hint: "When b is 6, c is 4 × 6." },
    { alt: [
      { rule: ["y", "x", 3], add: 2, xs: [0, 1, 2, 3], give: "rule", step: 1, trap: [2, 3, 4, 5], ask: "Tacos are $3 each, plus $2 to bring them. Fly y = 3x + 2." },
      { rule: ["c", "b", 7], give: "graph", trap: 14, ask: "Every ride costs the same. Find the rule: c = ? × b" },
      { rule: ["p", "h", 8], xs: [1, 2, 3, 4], give: "rule", step: 4, trap: [8, 12, 16, 20], ask: "Dog walking pays $8 an hour. Fly the drones so they follow p = 8h." }] }
  ],
}));
