// Wizard Kitchen: The Recipe Scroll. Skill 4.MD.A.1-3. Feet 1, 2, 3 go with inches 12, 24, 36.
// The known slip: adding 1 each time, 12, 13, 14.
Sidekick.game(Sidekick.shell({
  shell: "wizardkitchen", sky: "moss",
  title: "Wizard Kitchen: The Recipe Scroll",
  emoji: "🍲",
  premise: "The scroll has blank spots! Drop sacks into the pots and the scroll writes the numbers.",
  outro: "Each new foot adds 12 more inches, every time.",
  hint: "Look at the top number. That many sacks go in the pot.",
  tag: "adds_one_each_time",
  rounds: [
    { table: [1, 2, 3], unit: ['ft', 'in'] },
    { table: [1, 2, 3], unit: ['lb', 'oz'] },
    { table: [1, 2, 4], unit: ['h', 'min'], hint: "The scroll jumps from 2 to 4. How many sacks for 4 hours?" },
    { table: [1, 2, 3, 5], unit: ['gal', 'qt'], hint: "One sack for every gallon." },
    { alt: [{ table: [1, 3, 4], unit: ['ft', 'in'] }, { table: [1, 2, 3, 4], unit: ['kg', 'g'] }, { table: [1, 2, 5], unit: ['lb', 'oz'] }] },
  ],
}));
