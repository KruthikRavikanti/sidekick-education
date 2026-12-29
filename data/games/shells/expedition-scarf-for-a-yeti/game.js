// Expedition: Scarf for a Yeti. Skill 4.OA.A.3-1. Multistep word problems with all four operations.
// The known slip: stopping after the first step (144, when 4 goats still take their yarn).
Sidekick.game(Sidekick.shell({
  shell: "expedition",
  place: "peak",
  title: "Expedition: Scarf for a Yeti",
  emoji: "🧣",
  premise: "Nana Yak sends yarn up the mountain. Goats take some on the way. What is left for Yeti?",
  outro: "One step, then the next. Each step hands its number on.",
  hint: "Go from camp to camp. Ask what each camp does to the yarn.",
  tag: "stops_after_first_step",
  rounds: [
    { camps: [["x", 20, 3, "ball"], ["-", 15, 2, "goat"]],
      ask: "3 balls of 20\u00a0m go up. 2 goats take 15\u00a0m each. Yeti gets the rest!" },
    { camps: [["x", 15, 8, "ball"], ["-", 45, 1, "bird"]], pull: true, trap: 120,
      ask: "8 balls of 15\u00a0m go up. A bird takes 45\u00a0m. How long is the scarf?" },
    { camps: [["x", 60, 1, "ball"], ["/", 1, 4, "cousin"], ["-", 3, 1, "bow"]],
      ask: "4\u00a0cousins share 60\u00a0m. Then ours cuts off 3\u00a0m for a bow. Act it out!",
      hint: "First pack the yarn. Then 4 cousins share it. Then the bow." },
    { camps: [["x", 25, 4, "ball"], ["+", 20, 1, "boot"], ["/", 1, 3, "cousin"]], pull: true, trap: 120,
      ask: "4 balls of 25\u00a0m, 20\u00a0m in a boot. 3 share it. How long is one scarf?",
      hint: "4 × 25, then 20 more. Then share it by 3." },
    { alt: [
      { camps: [["x", 24, 6, "ball"], ["-", 30, 4, "goat"]], pull: true, trap: 144,
        ask: "6 balls of 24\u00a0m go up. 4 goats take 30\u00a0m each. How long is the scarf?" },
      { camps: [["x", 26, 5, "ball"], ["-", 35, 3, "goat"]], pull: true, trap: 130,
        ask: "5 balls of 26\u00a0m go up. 3 goats take 35\u00a0m each. How long is the scarf?" },
      { camps: [["x", 18, 7, "ball"], ["-", 40, 2, "bird"]], pull: true, trap: 126,
        ask: "7 balls of 18\u00a0m go up. 2 birds take 40\u00a0m each. How long is the scarf?" }
    ] }
  ],
}));
