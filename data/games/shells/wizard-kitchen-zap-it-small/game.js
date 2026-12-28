// Wizard Kitchen: Zap It Small. Skill 4.MD.A.1-1. Each meter breaks into 100 centimeters, so 3 meters are 300.
// The known slip: the relation is upside down or the wrong power of ten (0.03, 30).
Sidekick.game(Sidekick.shell({
  shell: "wizardkitchen", sky: "plum",
  title: "Wizard Kitchen: Zap It Small",
  emoji: "🍲",
  premise: "Pick a wand and zap big things into tiny ones. Then see who climbs out of the pot!",
  outro: "A smaller unit means more of them: 3 meters is 300 centimeters.",
  hint: "How many small ones hide in one big one? Pick that wand.",
  tag: "wrong_power_of_ten",
  rounds: [
    { zap: 3, unit: ['m', 'cm'], trap: 10 },
    { zap: 5, unit: ['kg', 'g'], trap: 100, hint: "Kilo means a thousand." },
    { zap: 4, unit: ['cm', 'mm'], trap: 100, hint: "Look at a ruler. 10 tiny lines make 1 centimeter." },
    { zap: 2, unit: ['L', 'mL'], trap: 100, hint: "Milli means a thousand of them make 1." },
    { alt: [{ zap: 4, unit: ['km', 'm'], trap: 100 }, { zap: 3, unit: ['kg', 'g'], trap: 10 }, { zap: 5, unit: ['m', 'cm'], trap: 1000 }] },
  ],
}));
