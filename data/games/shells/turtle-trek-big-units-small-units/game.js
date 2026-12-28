// Turtle Trek: Big Units, Small Units. Skill 4.MD.A.2-1. Word problems that mix meters and centimeters, hours and minutes, dollars and cents.
// The known slip: ignores the units (117 for 3 meters take away 120 centimeters).
Sidekick.game(Sidekick.shell({
  shell: "turtletrek",
  title: "Turtle Trek: Big Units, Small Units",
  emoji: "🐢",
  premise: "Ropes, melons and movies! Kelpie hops in big units and small units on one long line.",
  outro: "Change everything to the same unit first. Then add or take away.",
  hint: "How many small units are in one big unit?",
  tag: "ignores_units",
  sky: "sunset",
  riders: ["🐙", "🦀", "🐸", "🦞", "🐠", "🐚"],
  rounds: [
    { have: 0, go: [2, 15], big: "hour", small: "minute", per: 60, step: 15, trap: 215, ask: "The movie is 2 hours 15 minutes long. How many minutes is that?", why: "2 hours are not 200 minutes. Each hour is 60 minutes!" },
    { have: 3, less: 120, big: "meter", small: "centimeter", per: 100, step: 10, trap: 117, ask: "A rope is 3 meters. The crab snips off 120 centimeters. How much is left?", hint: "3 meters are 300 centimeters." },
    { have: 2, less: 500, big: "kilogram", small: "gram", per: 1000, step: 100, trap: 498, ask: "A melon weighs 2 kilograms. Kelpie eats 500 grams. How much is left?", hint: "2 kilograms are 2,000 grams." },
    { have: 5, less: 125, big: "dollar", small: "cent", per: 100, step: 25, trap: 120, ask: "You have 5 dollars. A sun hat costs 125 cents. How much is left?", hint: "5 dollars are 500 cents." },
    { alt: [
      { have: 4, less: 18, big: "foot", small: "inch", per: 12, step: 1, mid: 6, trap: 14, ask: "A ribbon is 4 feet. You cut off 18 inches. How much is left?" },
      { have: 3, less: 750, big: "liter", small: "milliliter", per: 1000, step: 50, mid: 250, trap: 747, ask: "A jug holds 3 liters. The octopus drinks 750 milliliters. How much is left?" },
      { have: 3, less: 45, big: "hour", small: "minute", per: 60, step: 15, trap: 42, ask: "The trip is 3 hours. Kelpie swam for 45 minutes. How much time is left?" },
    ] },
  ],
}));
