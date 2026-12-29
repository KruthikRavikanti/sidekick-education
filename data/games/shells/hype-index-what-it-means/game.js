// Hype Index: What It Means. Skill 8.SP.A.3-2. The slope and the start of a linear model, in words with units.
// The known slip: giving the slope the wrong units ("8 hours").
Sidekick.game(Sidekick.shell({
  shell: "hypeindex",
  title: "Hype Index: What It Means",
  emoji: "💬",
  premise: "Say what the numbers in a model mean. The stairs on the wall do exactly what your sentence says.",
  outro: "The number with the times sign is the change for each 1 more. The number alone is the start.",
  hint: "1 more along. How much up? And where does it start?",
  tag: "units_on_the_wrong_number",
  tone: 6,
  rounds: [
    { read: [8, 55], mix: [0, 2, 3, 1, 4], x: ["hype", 5, 1, "", "hype", "hype"], y: ["price", 100, 10, "$"] },
    { read: [6, 10], mix: [2, 1, 0, 4, 3], x: ["hours", 8, 1, "", "hour", "hours"], y: ["fans", 60, 10] },
    { read: [-5, 50], mix: [1, 3, 4, 0, 2], x: ["minutes", 10, 1, "", "minute", "minutes"], y: ["pairs", 50, 10], ask: "Pairs left = 50 − 5 × minutes. What do the numbers say?" },
    { read: [2.5, 4], mix: [3, 0, 1, 2, 4], x: ["weeks", 6, 1, "", "week", "weeks"], y: ["cm", 20, 2], ask: "The shop plant: height = 2.5 × weeks + 4. What do the numbers say?" },
    { alt: [
      { read: [12, 20], mix: [3, 1, 2, 4, 0], x: ["hype", 6, 1, "", "hype", "hype"], y: ["price", 100, 10, "$"] },
      { read: [-4, 40], mix: [2, 0, 4, 3, 1], x: ["minutes", 10, 1, "", "minute", "minutes"], y: ["pairs", 40, 10], ask: "Pairs left = 40 − 4 × minutes. What do the numbers say?" },
      { read: [3, 15], mix: [4, 1, 3, 0, 2], x: ["hours", 10, 1, "", "hour", "hours"], y: ["fans", 50, 10] }
    ] }
  ],
}));
