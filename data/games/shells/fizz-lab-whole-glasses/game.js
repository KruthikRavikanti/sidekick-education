// Fizz Lab: Whole Glasses. Skill 3.NF.A.3-3. Whole numbers can be written as fractions: 4/4 = 1 and 3 = 3/1.
// The known slip: thinking 4/4 is 4, or not a whole.
Sidekick.game(Sidekick.shell({
  shell: "fizzlab",
  air: "peach",
  title: "Fizz Lab: Whole Glasses",
  emoji: "🥤",
  premise: "Pour part by part and fill whole glasses. How many parts does it take?",
  outro: "When top and bottom match, it is 1 whole. Any whole number can go over 1.",
  hint: "How many parts fill one glass? The bottom number tells you.",
  tag: "four_fourths_is_four",
  rounds: [
    { whole: 1, d: 4, trap: 1 },
    { whole: 3, d: 1, trap: 1, hint: "These glasses are not cut. One pour is one whole glass." },
    { set: [6, 3], trap: 3, teach: 1, hint: "Three thirds fill one glass. How many glasses is six thirds?" },
    { set: [8, 2], trap: 2, hint: "Two halves fill one glass. How many glasses is eight halves?" },
    { alt: [{ whole: 2, d: 5, trap: 2 }, { whole: 3, d: 2, trap: 3 }, { whole: 2, d: 6, trap: 2 }] }
  ],
}));
