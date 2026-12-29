// Wizard Kitchen: Fill One, Copy It. Skill 4.MD.A.1-2. 12 inches fill a foot, 60 minutes fill an hour. 4 feet are 4 x 12.
// The known slip: 10 or 100 for every unit, so 4 feet = 40 inches.
Sidekick.game(Sidekick.shell({
  shell: "wizardkitchen", sky: "honey",
  title: "Wizard Kitchen: Fill One, Copy It",
  emoji: "🍲",
  premise: "Fill one foot with inches, right to the end. Then wave the wand and copy it!",
  outro: "Find out what one holds. Then make copies of it.",
  hint: "Is the big one full? Leave no empty space.",
  tag: "ten_for_everything",
  rounds: [
    { fill: 4, unit: ['ft', 'in'], trap: 10 },
    { fill: 3, unit: ['h', 'min'], trap: 10, hint: "Go all the way round the clock." },
    { fill: 2, unit: ['lb', 'oz'], trap: 10, hint: "A pound holds more than 10 ounces. Fill it up." },
    { fill: 5, unit: ['gal', 'qt'], trap: 10, hint: "A quart is a quarter of a gallon." },
    { alt: [{ fill: 6, unit: ['ft', 'in'], trap: 10 }, { fill: 4, unit: ['h', 'min'], trap: 10 }, { fill: 3, unit: ['lb', 'oz'], trap: 10 }] },
  ],
}));
