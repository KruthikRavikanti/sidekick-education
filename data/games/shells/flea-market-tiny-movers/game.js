// Flea Market: Tiny Movers. Skill 4.MD.A.1-1. 3 meters = 300 centimeters: a small unit needs MORE of them.
// The known slip: a smaller unit sounds like a smaller number, so the child divides (3 meters = 0.03 centimeters).
Sidekick.game(Sidekick.shell({
  shell: "fleamarket",
  title: "Flea Market: Tiny Movers",
  emoji: "🌭",
  premise: "Fleas run a market on a sleeping dog. One flea carries only a tiny bit. How many must come?",
  outro: "Small units are tiny, so you need more of them. 1 meter is 100 centimeters.",
  hint: "One flea is tiny. How many does it take for just one big piece?",
  tag: "smaller_unit_smaller_number",
  rounds: [
    { kind: "haul", n: 3, what: "sausage" },
    { kind: "haul", n: 5, what: "cheese", hint: "1 kilogram is 1,000 grams." },
    { kind: "haul", n: 2, what: "lemonade", hint: "1 liter is 1,000 milliliters." },
    { kind: "haul", n: 4, what: "sausage", from: 4, hint: "1 meter is 100 centimeters." },
    { alt: [
      { kind: "haul", n: 7, what: "leash" },
      { kind: "haul", n: 6, what: "sausage", from: 4 },
      { kind: "haul", n: 9, what: "leash" }
    ] }
  ],
  spares: [
    { kind: "haul", n: 8, what: "sausage" },
    { kind: "haul", n: 5, what: "sausage" },
    { kind: "haul", n: 3, what: "cheese" },
    { kind: "haul", n: 8, what: "cheese" },
    { kind: "haul", n: 4, what: "lemonade" },
    { kind: "haul", n: 6, what: "lemonade" },
    { kind: "haul", n: 2, what: "sausage", from: 4 },
    { kind: "haul", n: 9, what: "sausage", from: 3 }
  ]
}));
