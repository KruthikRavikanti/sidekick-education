// Free Throw Lab: The Line Settles. Skill 7.SP.C.6-1. The share after many tries is a good estimate of the chance.
// The known slip: "it goes in or it does not, so it is one half".
Sidekick.game(Sidekick.shell({
  shell: "freethrow",
  title: "Free Throw Lab: The Line Settles",
  emoji: "🏀",
  premise: "How good is this robot, really? Run shot after shot until the jumpy line calms down.",
  outro: "A few tries can fool you. After many tries, the share settles near the real chance.",
  hint: "Run every try first. Then lay the blue bar where the orange line went flat.",
  tag: "expects_even_chances",
  rounds: [
    { kind: "settle", made: 30, of: 100, name: "Rusty" },
    { kind: "settle", made: 160, of: 200, name: "Swish" },
    { kind: "settle", made: 70, of: 200, prop: "cup" },
    { kind: "settle", made: 60, of: 300, name: "Wobbles" },
    { alt: [
      { kind: "settle", made: 130, of: 200, name: "Bolt" },
      { kind: "settle", made: 75, of: 300, prop: "cup" },
      { kind: "settle", made: 140, of: 400, name: "Clank" }
    ] }
  ],
}));
