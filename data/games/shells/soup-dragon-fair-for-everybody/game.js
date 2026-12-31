// Soup Dragon: Fair for Everybody. Skill 5.NF.B.3-2. Sharing problems with fraction answers, next to stories with the same numbers and other math.
// The known slip: not seeing that sharing equally means dividing (5 liters, 4 knights: takes away, 1 is left).
Sidekick.game(Sidekick.shell({
  shell: "soupdragon",
  place: "hall",
  title: "Soup Dragon: Fair for Everybody",
  emoji: "🥣",
  premise: "It is dinner time in the castle. You hand out the soup. Will it be fair for every knight?",
  outro: "Sharing equally is dividing. 3 liters for 4 knights is {3/4} liter each.",
  hint: "Does every knight have the same? Is all the soup gone?",
  tag: "shares_with_other_math",
  rounds: [
    { feast: [3, 4],
      ask: "4 knights share 3 liters equally. How much does each one get?" },
    { feast: [5, 4], drinks: 1,
      ask: "5 liters. 4 knights drink 1 liter each. How much is left?",
      hint: "They stop after 1 liter each. Leave the rest on the shelf." },
    { feast: [5, 4], line: true,
      ask: "5 liters for 4 knights, the same for each. How much does one get?",
      hint: "Every liter gives each knight one fourth. How many liters are there?" },
    { feast: [5, 4], gulp: 2, line: true,
      ask: "5 liters. Chili gulps 2. Then 4 knights share the rest. How much for each?",
      hint: "First the dragon. Then share what is there." },
    { alt: [
      { feast: [7, 4], line: true, ask: "4 knights share 7 liters equally. How much does each one get?" },
      { feast: [5, 3], line: true, ask: "3 knights share 5 liters equally. How much does each one get?" },
      { feast: [7, 3], drinks: 2, ask: "7 liters. 3 knights drink 2 liters each. How much is left?" }
    ] }
  ],
  spares: [
    { feast: [2, 5], line: true, ask: "5 knights share 2 liters equally. How much does each one get?" },
    { feast: [2, 3], ask: "3 knights share 2 liters equally. How much does each one get?" },
    { feast: [4, 5], line: true, ask: "5 knights share 4 liters equally. How much does each one get?" },
    { feast: [7, 5], drinks: 1, ask: "7 liters. 5 knights drink 1 liter each. How much is left?" },
    { feast: [6, 4], drinks: 1, ask: "6 liters. 4 knights drink 1 liter each. How much is left?" },
    { feast: [6, 5], gulp: 3, line: true, ask: "6 liters. Chili gulps 3. Then 5 knights share the rest. How much for each?" },
    { feast: [6, 3], gulp: 2, ask: "6 liters. Chili gulps 2. Then 3 knights share the rest. How much for each?" }
  ],
}));
