// Bubble Bath: Not Only Double. Skill 4.NF.A.1-1. Multiply numerator and denominator by the same number.
// The mistake: thinking that equal fractions only come from doubling.
Sidekick.game(Sidekick.shell({
  shell: "bubblebath",
  title: "Bubble Bath: Not Only Double",
  emoji: "🫧",
  premise: "Hilda the hippo takes a bath. Every duck wants a bubble hat. Split the bubbles until there are just enough!",
  outro: "Times 3 and times 5 work too. Top and bottom by the same number!",
  hint: "How many bubbles must each one turn into?",
  tag: "only_doubles",
  rounds: [
    { share: [2, 5], ducks: 15, hint: "Doubling 5 makes 10, then 20. Which wand makes 15?" },
    { share: [3, 4], purple: 9, hint: "3 purple ones must turn into 9. How many each?" },
    { share: [2, 3], ducks: 12, hint: "3 bubbles must turn into 12. How many each?" },
    { share: [3, 5], split: 4, hint: "Look at one purple bunch. Count its bubbles." },
    { alt: [{ share: [5, 6], ducks: 18 }, { share: [3, 7], ducks: 14, double: true, tag: "doubles_too_often", hint: "7 bubbles must turn into 14. How many each?" }, { share: [2, 5], ducks: 30, hint: "Two wands work too. 5 times what makes 30?" }] }
  ],
  spares: [
    { share: [1, 3], ducks: 9, hint: "3 bubbles must turn into 9. How many each?" },
    { share: [3, 4], ducks: 20, hint: "4 bubbles must turn into 20. How many each?" },
    { share: [2, 3], purple: 10, hint: "2 purple ones must turn into 10. How many each?" },
    { share: [3, 5], purple: 9, hint: "3 purple ones must turn into 9. How many each?" },
    { share: [1, 4], split: 5, hint: "Look at the purple bunch. Count its bubbles." },
    { share: [2, 6], split: 3, hint: "Look at one purple bunch. Count its bubbles." }
  ],
}));
