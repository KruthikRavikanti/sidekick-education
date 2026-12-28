// Taste Test: Stir First. Skill 7.SP.A.1-2. Random picking makes a sample fair. Size alone does not.
// The known slip: trusting a big sample of whoever was easy to reach.
Sidekick.game(Sidekick.shell({
  shell: "tastetest",
  title: "Taste Test: Stir First",
  emoji: "🥄",
  premise: "All the carrots float on top. Mix the pot before you dip, or your spoon will tell a fib.",
  outro: "Random beats big. Mix well first, and even a small spoon tells the truth.",
  hint: "Mix 3 times before you take the sample. Watch the colors spread out.",
  tag: "trusts_convenience_sample",
  rounds: [
    { kind: "stir", thing: "pot", A: 30, small: ["Spoon", 10, 1], big: ["Giant ladle", 24, 3], time: 4, what: ["carrots", "peas"], ask: "What is in this pot? Get a sample you can trust. You have 4 minutes." },
    { kind: "stir", thing: "drum", A: 24, each: 20, small: ["100 names", 5, 1], big: ["500 names", 25, 3], time: 5, what: ["loud fans", "the rest"], col: ["#e4572e", "#2a9d8f"], ask: "The loudest fans crowd the hatch. Pick names that speak for the whole school." },
    { kind: "stir", thing: "line", A: 30, small: ["Ask 10", 10, 1], big: ["Ask 24", 24, 3], time: 4, what: ["Grade 8", "Grade 6"], col: ["#7a5cc0", "#f0a202"], ask: "Grade 8 always runs to the front of the line. Who do you ask?" },
    { kind: "stir", thing: "pot", A: 24, small: ["Spoon", 10, 1], big: ["Giant ladle", 24, 3], time: 6, what: ["tomato", "corn"], col: ["#d8432b", "#f5c02c"], ask: "You have 6 minutes this time. Get a sample you can trust." },
    { alt: [
      { kind: "stir", thing: "drum", A: 30, each: 20, small: ["200 names", 10, 1], big: ["480 names", 24, 3], time: 4, what: ["poll fans", "the rest"], col: ["#7a5cc0", "#2a9d8f"], ask: "Poll fans push their names to the hatch. Get names you can trust." },
      { kind: "stir", thing: "line", A: 24, small: ["Ask 10", 10, 1], big: ["Ask 24", 24, 3], time: 4, what: ["players", "others"], col: ["#e4572e", "#2a9d8f"], ask: "The soccer team is first in line. Get a sample of the whole line." },
      { kind: "stir", thing: "pot", A: 30, small: ["Spoon", 10, 1], big: ["Giant ladle", 24, 3], time: 4, what: ["mushroom", "beans"], col: ["#a9744a", "#5fae4b"], ask: "The mushrooms float. Get a sample of the whole pot." }
    ] }
  ],
}));
