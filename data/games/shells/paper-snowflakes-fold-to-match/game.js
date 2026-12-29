// Paper Snowflakes: Fold to Match. Skill GA-2-GSR.7.2-1. A line of symmetry folds a thing so both halves match.
// The known slip: thinking any line through the middle works.
Sidekick.game(Sidekick.shell({
  shell: "snowflake",
  sky: "dusk",
  title: "Paper Snowflakes: Fold to Match",
  emoji: "❄️",
  premise: "Turn the thread and fold the paper. If both sides match, snip! It opens into lace.",
  outro: "Both sides match on a line of symmetry. Any other fold leaves a corner out.",
  hint: "Think of folding on the thread. Will every part land on a partner?",
  tag: "any_line_through_the_middle",
  rounds: [
    { turn: "heart", from: 0, trap: 45 },
    { turn: "fish", tilt: 90, from: 120, trap: 90 },
    { snip: "F", trap: "", teach: 2, hint: "The top has a long arm. Does the bottom have one too?" },
    { turn: "butterfly", tilt: 30, from: 45, trap: 90 },
    { alt: [{ turn: "leaf", tilt: -45, from: 150, trap: 90 }, { turn: "bell", tilt: 60, from: 60, trap: 90 }, { turn: "arrow", tilt: -60, from: 105, trap: 0 }] }
  ],
}));
