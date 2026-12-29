// Coin Wash: The Quarter's Bath. Skill GA-1-MDR.6.3-1. Know the quarter by sight and that it is worth 25 cents.
// The known slip: a quarter is worth 4 cents.
Sidekick.game(Sidekick.shell({
  shell: "coinwash",
  title: "Coin Wash: The Quarter's Bath",
  emoji: "🛁",
  sky: "noon",
  premise: "The quarter wants a bubble bath. It needs 25 cents of bubbles, and not one less!",
  outro: "A quarter is worth 25 cents.",
  hint: "Fill every spot in the tub. Five rows of five make 25.",
  tag: "quarter_is_four_cents",
  rounds: [
    { kind: "tub", use: ["d", "n", "p"], trap: 4 },
    { kind: "find", want: "q", pile: ["n", "q", "p", "d", "n"], trap: "n", why: "That one is a nickel. A quarter is the biggest coin." },
    { kind: "tub", use: ["n"], trap: 5, ask: "Only nickels are left today! Fill the tub with 25 cents." },
    { kind: "tub", use: ["d", "p"], start: 10, trap: 14, ask: "A dime jumped in first! Fill up the rest, to 25 cents.", why: "That is only 14 cents. A quarter is 25 cents." },
    { alt: [
      { kind: "tub", use: ["d", "n"], trap: 5 },
      { kind: "tub", use: ["d", "n", "p"], start: 5, trap: 9, ask: "A nickel jumped in first! Fill up the rest, to 25 cents." },
      { kind: "tub", use: ["n", "p"], trap: 4 }
    ] }
  ],
}));
