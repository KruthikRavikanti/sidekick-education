// Glitch Hunt: Twins or Fake. Skill 6.EE.A.4-1. Test two expressions with several values of x.
// The known slip: testing one value only. Every fake here matches at the x where the round opens.
Sidekick.game(Sidekick.shell({
  shell: "glitchhunt",
  title: "Glitch Hunt: Twins or Fake",
  emoji: "👾",
  glow: "green",
  premise: "Two screens should show the same number for every x. One bug is faking it. Catch it on film.",
  outro: "One match can be luck. Test more values before you say two expressions are twins.",
  hint: "Try a few different x. Zero and bigger numbers are good tests.",
  tag: "tests_one_value",
  rounds: [
    { a: "2(x + 3)", b: "2x + 6", x: 1, hi: 5 },
    { a: "3x + 2", b: "5x", x: 1, hi: 5, hint: "They match at x = 1. What about x = 2?" },
    { a: "4x − x", b: "3x", x: 2, hi: 6, hint: "Three frames that match, from three different x." },
    { a: "x²", b: "2x", x: 2, hi: 5, hint: "This bug is good. It matches twice. Keep sliding.", why: "They match at 0 and at 2. Try x = 1 or x = 3.", win: "x² and 2x match at 0 and 2, and split everywhere else. Not equivalent." },
    { alt: [
      { a: "2x + 5", b: "7x", x: 1, hi: 4 },
      { a: "4x + 3", b: "3x + 5", x: 2, hi: 6 },
      { a: "3(x + 2)", b: "3x + 6", x: 2, hi: 6 }
    ] }
  ],
}));
