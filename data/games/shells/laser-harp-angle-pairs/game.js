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
    { pair: "line", known: 65, trap: 25, ask: "These two are supplementary. Fill the rest of the straight beam.", hint: "A straight beam is 180°. How much is left after 65°?" },
    { pair: "corner", known: 28, trap: 152, ask: "These two are complementary. Fill the rest of the square corner.", hint: "A square corner is 90°. How much is left after 28°?" },
    { pair: "cross", known: 48, trap: 132, ask: "These two are vertical angles. Match the one straight across.", hint: "Two straight beams make an X. Angles straight across are equal." },
    { pair: "line", known: [90, 35], trap: 90, why: "Take away both angles from 180°, not just one.", ask: "Three neighbors share a straight beam. Fill the last one.", hint: "90° and 35° are taken. What is left of 180°?" },
    { alt: [
      { pair: "corner", known: 37, trap: 143, ask: "Complementary to 37°. Fill it in." },
      { pair: "line", known: 128, trap: 38, ask: "Supplementary to 128°. Fill it in." },
      { pair: "cross", known: [41, 32], trap: 41, ask: "Match the whole angle straight across." }
    ] }
  ],
}));
