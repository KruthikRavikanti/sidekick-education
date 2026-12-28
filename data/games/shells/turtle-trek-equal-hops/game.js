// Turtle Trek: Equal Hops. Skill 4.MD.A.2-2. Money, liters and kilograms in halves and quarters: every hop is one thing, all the same size.
// The known slip: $3.25 for 3 notebooks at $1.25 (the quarter counts only once).
Sidekick.game(Sidekick.shell({
  shell: "turtletrek",
  title: "Turtle Trek: Equal Hops",
  emoji: "💰",
  premise: "One hop for each thing you buy or fill. Stretch the hop to the right size and go!",
  outro: "Every hop has the whole part and the small part too.",
  hint: "One hop is one thing. Make it the right size first.",
  tag: "part_counted_once",
  sky: "lagoon",
  riders: ["🦞", "🐸", "🦀", "🐠", "🐙", "🐚"],
  rounds: [
    { each: 5, q: 4, n: 3, max: 5, unit: "dollar", thing: "notebook", trap: "3.25", ask: "A notebook costs $1.25. The octopus buys 3. How much is that?" },
    { each: 1, q: 2, fill: 2, max: 3, unit: "liter", thing: "glass", things: "glasses", trap: 1, ask: "A jug holds 2 liters. A glass holds {1/2} liter. How many glasses?", hint: "Two halves make 1 liter." },
    { each: 3, q: 2, n: 4, max: 8, unit: "kilogram", thing: "bag", trap: "4.5", ask: "A bag of sand weighs 1.5 kilograms. How heavy are 4?", hint: "Two bags weigh 3 kilograms." },
    { each: 3, q: 4, fill: 3, max: 4, unit: "liter", thing: "bowl", trap: 2, ask: "Kelpie has 3 liters of soup. A bowl holds {3/4} liter. How many bowls?", hint: "Hop 3 quarters each time until you reach 3 liters." },
    { alt: [
      { each: 3, q: 4, n: 5, max: 5, unit: "dollar", thing: "shell", trap: "5.75", ask: "A shell costs $0.75. You buy 5. How much is that?" },
      { each: 1, q: 4, fill: 2, max: 3, unit: "liter", thing: "cup", trap: 2, ask: "A pot holds 2 liters. A cup holds {1/4} liter. How many cups?" },
      { each: 9, q: 4, n: 2, max: 6, unit: "dollar", thing: "kite", trap: "4.25", ask: "A kite costs $2.25. You buy 2. How much is that?" },
    ] },
  ],
}));
