// Soup Dragon: Which Tool? Skill 4.NF.B.4-3. Word problems that multiply a fraction by a whole number, next to stories with the same numbers and other math.
// The known slip: adding the two numbers in every story (4 knights, 3/4 liter each: 4 3/4).
Sidekick.game(Sidekick.shell({
  shell: "soupdragon",
  place: "kitchen",
  title: "Soup Dragon: Which Tool?",
  emoji: "🍲",
  premise: "Chili the dragon cooks for hungry knights. Read the story, grab the tool that fits, and make the soup!",
  outro: "Same scoop for every knight? That is times. The story picks the math, not the numbers.",
  hint: "Act it out in your head. Who gets soup, and how much?",
  tag: "adds_in_every_story",
  rounds: [
    { each: [4, 3, 4],
      ask: "4 knights eat {3/4} liter each. How much soup do they eat?" },
    { mix: [4, 3, 4],
      ask: "Chili has 4 liters. He adds {3/4} liter of milk. How much now?",
      hint: "Soup goes to soup. Where can they meet?" },
    { each: [5, 2, 3],
      ask: "5 knights each fill a {2/3} liter bottle. How much soup is that?",
      hint: "Every knight has a bottle of the same size." },
    { share: [3, 5],
      ask: "3 liters for 5 knights, the same for each. How much is one bowl?",
      hint: "The soup is there already. Now it has to be split." },
    { alt: [
      { each: [6, 3, 4], ask: "6 cold knights drink {3/4} liter each. How much do they drink?" },
      { mix: [5, 2, 3], ask: "Chili has 5 liters. A knight adds {2/3} liter of milk. How much now?" },
      { each: [5, 5, 6], ask: "5 hungry knights slurp {5/6} liter each. How much soup is gone?" }
    ] }
  ],
  spares: [
    { each: [4, 4, 5], ask: "4 knights pack {4/5} liter each for a trip. How much soup is that?" },
    { each: [3, 2, 5], ask: "3 knights sip {2/5} liter each. How much soup do they sip?" },
    { each: [6, 2, 3], ask: "6 knights win {2/3} liter of soup each. How much soup is that?" },
    { mix: [3, 2, 5], ask: "Chili has 3 liters. He adds {2/5} liter of cream. How much now?" },
    { mix: [5, 1, 3], ask: "Chili has 5 liters. {1/3} liter of rain drips in. How much now?" },
    { share: [2, 5], ask: "2 liters for 5 knights, the same for each. How much is one bowl?" },
    { share: [5, 3], ask: "5 liters for 3 knights, the same for each. How much is one bowl?" }
  ],
}));
