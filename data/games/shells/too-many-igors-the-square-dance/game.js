// Too Many Igors: The Square Dance. Skill 6.EE.A.1-2. What does the small 2 belong to? (2 + 3)², 2² + 3² and 2 + 3² on one dance floor.
// The mistake: the power is given to each part in the brackets, so (2 + 3)² becomes 4 + 9 = 13.
Sidekick.game(Sidekick.shell({
  shell: "igors",
  title: "Too Many Igors: The Square Dance",
  emoji: "👻",
  premise: "Everybody at the castle ball dances in squares. If a place stays empty, a ghost takes it.",
  outro: "Brackets first: (2 + 3)^2 = 5^2 = 25. That is more than 2^2 + 3^2 = 13.",
  hint: "Look for brackets. Do the two teams hold hands, or does each one dance alone?",
  tag: "power_on_each_part",
  rounds: [
    { kind: "ball", teams: [2, 3], says: "whole" },
    { kind: "ball", teams: [3, 2], says: "one", tag: "exponent_after_the_rest", hint: "The small 2 stands next to one number only. Which team is that?" },
    { kind: "ball", teams: [4, 2], says: "whole", hint: "How many stand in the first row when they hold hands?" },
    { kind: "ball", teams: [4, 2], says: "each", tag: "exponent_after_the_rest", hint: "The same numbers, but no brackets. Count the small 2s." },
    { alt: [
      { kind: "ball", teams: [3, 4], says: "whole" },
      { kind: "ball", teams: [6, 2], says: "whole" },
      { kind: "ball", teams: [4, 3], says: "each", tag: "exponent_after_the_rest" }
    ] }
  ],
  spares: [
    { kind: "ball", teams: [1, 4], says: "whole" },
    { kind: "ball", teams: [5, 1], says: "whole" },
    { kind: "ball", teams: [2, 5], says: "whole" },
    { kind: "ball", teams: [1, 4], says: "one", tag: "exponent_after_the_rest" },
    { kind: "ball", teams: [5, 3], says: "one", tag: "exponent_after_the_rest" },
    { kind: "ball", teams: [1, 3], says: "each", tag: "exponent_after_the_rest" },
    { kind: "ball", teams: [2, 3], says: "each", tag: "exponent_after_the_rest" }
  ]
}));
