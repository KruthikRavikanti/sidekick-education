// Paint Roller Road: Turn After Turn. Skill 7.G.B.4-1.
// Circumference used forward and backward: stripes from several turns (turns × π × d), and working back from a painted stripe to the diameter or the radius of the wheel.
// The known slip: painting only one turn, or stopping at the way across when the radius is asked
Sidekick.game(Sidekick.shell({
  shell: "wheel",
  title: "Paint Roller Road: Turn After Turn",
  emoji: "🛞",
  premise: "A wheel with wet paint, and a hamster on top. Plant the flag where it will stop!",
  outro: "Every turn paints π × the way across. Work forward or work back.",
  hint: "How much does ONE turn paint? Then: how many turns?",
  tag: "forgets_the_turns",
  rounds: [
    // 1: the first turn is painted. Only: where does the next one end?
    { d: 3, turns: 2, trap: 3 },
    // 2: the same job, but the first turn is not there
    { d: 4, turns: 3, trap: 4 },
    // 3: now the radius is given
    { r: 3, turns: 2, trap: 6, hint: "The radius goes only half way across. How far across is the whole wheel?" },
    // 4: backwards. The stripe is there, and the child makes the wheel
    { stripe: 20, find: "d", turns: 2, trap: 20 },
    // 5: backwards to the radius
    { stripe: 12, find: "r", trap: 12 },
    { alt: [{ r: 2, turns: 3, trap: 6 }, { stripe: 16, find: "r", trap: 16 }, { d: 5, turns: 3, trap: 5 }, { stripe: 24, find: "r", turns: 2, trap: 12 }] }
  ],
}));
