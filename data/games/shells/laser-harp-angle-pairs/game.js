// Laser Harp: Angle Pairs. Skill 7.G.B.5-1. Straight beam 180, square corner 90, straight across equal, neighbors add up.
// The known slip: mixing up supplementary (180) and complementary (90).
Sidekick.game(Sidekick.shell({
  shell: "laserharp",
  title: "Laser Harp: Angle Pairs",
  emoji: "🎤",
  premise: "Your harp has strings made of light. Fog hides one of them. Find its angle and strum.",
  outro: "Straight beam: 180°. Square corner: 90°. Straight across: equal.",
  hint: "Is it a straight beam (180°), a square corner (90°) or an X (equal)?",
  tag: "supplementary_complementary_swap",
  rounds: [
    { pair: "line", known: 65, trap: 25, ask: "The singer needs the full beam. Light the supplementary angle.", hint: "A straight beam is 180°. How much is left after 65°?" },
    { pair: "corner", known: 28, trap: 152, ask: "The drummer’s corner is half dark. Light the complementary angle.", hint: "A square corner is 90°. How much is left after 28°?" },
    { pair: "cross", known: 48, trap: 132, ask: "Both sides of the X must match. Light the vertical angle.", hint: "Two straight beams make an X. Angles straight across are equal." },
    { pair: "line", known: [90, 35], trap: 90, why: "Take away both angles from 180°, not just one.", ask: "Three neighbors share one straight beam. Light the last one.", hint: "90° and 35° are taken. What is left of 180°?" },
    { alt: [
      { pair: "corner", known: 37, trap: 143, ask: "The drummer is back. Light the complement of 37°." },
      { pair: "line", known: 128, trap: 38, ask: "The singer is back. Light the supplement of 128°." },
      { pair: "cross", known: [41, 32], trap: 41, ask: "The X has two gold parts now. Match them straight across." }
    ] }
  ],
}));
