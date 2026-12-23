// Paint Roller Road: Turn After Turn. Skill 7.G.B.4-1.
// Circumference used forward and backward: stripes from several turns (turns × π × d), and working back from a painted stripe to the diameter or the radius of the wheel.
// The known slip: painting only one turn, or stopping at the way across when the radius is asked
Sidekick.game(Sidekick.shell({
  shell: "wheel",
  title: "Paint Roller Road: Turn After Turn",
  emoji: "🛞",
  premise: "More turns, longer stripes. And sometimes the stripe is there and the wheel is the puzzle!",
  outro: "Every turn paints π × the way across. Work forward or work back.",
  hint: "How much does ONE turn paint? Then: how many turns?",
  tag: "forgets_the_turns",
  rounds: [
    { d: 3, turns: 2, trap: 3 },
    { r: 2, turns: 3, trap: 6 },
    { stripe: 12, find: "r", trap: 12 },
    { stripe: 20, find: "d", turns: 2, trap: 20 },
    { alt: [{ r: 3, turns: 2, trap: 6 }, { stripe: 16, find: "r", trap: 16 }, { d: 5, turns: 3, trap: 5 }, { stripe: 14, find: "r", trap: 14 }, { stripe: 24, find: "r", turns: 2, trap: 12 }] }
  ],
}));
