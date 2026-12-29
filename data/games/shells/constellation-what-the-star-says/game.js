// Constellation: What the Star Says. Skill 5.G.A.2-2. Say what a point means in a story.
// The known slip: reads the two numbers without knowing what they are about.
Sidekick.game(Sidekick.shell({
  shell: "constellation",
  title: "Constellation: What the Star Says",
  emoji: "⭐",
  premise: "Every star on the graph tells a tiny story. Make the picture match it!",
  outro: "One star tells you two things: when, and how much.",
  hint: "Look straight down from the star, then straight left. What do the two lines say?",
  tag: "point_has_no_meaning",
  rounds: [
    { kind: "story", scene: "flower", to: [2, 6], max: [7, 7] },
    { kind: "story", scene: "balloon", to: [5, 3], max: [6, 6] },
    { kind: "story", scene: "trail", to: [3, 12], max: [6, 15], step: 3, trap: [3, 3] },
    { kind: "story", scene: "tank", to: [6, 4], max: [8, 8] },
    { alt: [{ kind: "story", scene: "balloon", to: [4, 8], max: [8, 10], step: 2, trap: [8, 4] }, { kind: "story", scene: "flower", to: [7, 3], max: [8, 8] }, { kind: "story", scene: "tank", to: [2, 10], max: [6, 12], step: 2, trap: [2, 2] }] }
  ],
}));
