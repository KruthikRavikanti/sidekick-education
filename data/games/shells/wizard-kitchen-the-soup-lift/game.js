// Wizard Kitchen: The Soup Lift. Skill 5.MD.A.1-2. 3 pounds = 48 ounces, 5 feet = 60 inches, 80 ounces = 5 pounds.
// The known slip: 10 for every unit, 30 ounces.
Sidekick.game(Sidekick.shell({
  shell: "wizardkitchen", sky: "rose",
  title: "Wizard Kitchen: The Soup Lift",
  emoji: "🍲",
  premise: "Send the soup upstairs! Hang sacks that weigh the same as the pot, then let go and watch.",
  outro: "1 pound is 16 ounces and 1 foot is 12 inches. Not 10!",
  hint: "One pound needs its own sack of ounces. Which one is it?",
  tag: "ten_instead_of_twelve_or_sixteen",
  rounds: [
    { lift: 3, unit: ['lb', 'oz'], trap: 30 },
    { lift: 5, unit: ['ft', 'in'], trap: 50, hint: "Each foot of the well needs 12 inches of rope." },
    { lift: 80, unit: ['oz', 'lb'], trap: 8, hint: "16 ounces make 1 pound. Count by 16 up to 80." },
    { lift: 7, unit: ['gal', 'qt'], trap: 70, hint: "A gallon is 4 quarts." },
    { alt: [{ lift: 4, unit: ['lb', 'oz'], trap: 40 }, { lift: 6, unit: ['ft', 'in'], trap: 60 }, { lift: 96, unit: ['oz', 'lb'], trap: 9 }] },
  ],
}));
