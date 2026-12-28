// Wizard Kitchen: Slide the Snake. Skill 5.MD.A.1-1. 3.5 m = 350 cm: smaller unit, two places bigger.
// The known slip: the digits go the other way, 0.035.
Sidekick.game(Sidekick.shell({
  shell: "wizardkitchen", sky: "sea",
  title: "Wizard Kitchen: Slide the Snake",
  emoji: "🍲",
  premise: "Same snake, other units! Slide the digits, cook it and see how long the snake comes out.",
  outro: "Smaller units need a bigger number. Bigger units need a smaller number.",
  hint: "Is the new unit smaller? Then you need more of them.",
  tag: "slides_the_other_way",
  rounds: [
    { slide: 3.5, unit: ['m', 'cm'], trap: -2 },
    { slide: 2400, unit: ['g', 'kg'], trap: -2, ask: "2,400 grams = ? kilograms", hint: "A kilogram is big. You need fewer of them." },
    { slide: 45, unit: ['mm', 'cm'], trap: 1, hint: "10 millimeters make 1 centimeter." },
    { slide: 0.6, unit: ['L', 'mL'], trap: -2, hint: "1 liter is 1,000 milliliters. 0.6 is a bit more than half." },
    { alt: [{ slide: 1.25, unit: ['kg', 'g'], trap: -1 }, { slide: 750, unit: ['mL', 'L'], trap: -2 }, { slide: 6.2, unit: ['m', 'cm'], trap: -2 }] },
  ],
}));
