// Taste Test: Count Without Counting. Skill 7.SP.A.2-1. Mark some, mix, take a scoop, and the share tells you the total.
// The known slip: using the size of the scoop as the size of the pot.
Sidekick.game(Sidekick.shell({
  shell: "tastetest",
  title: "Taste Test: Count Without Counting",
  emoji: "🫘",
  premise: "How many beans are in the pot? Nobody wants to count them. Drop in some blue ones and take a scoop.",
  outro: "Mix in some marked ones. Their share in a scoop is about their share in the pot.",
  hint: "What share of the scoop is blue? Make blue the same share of the pot.",
  tag: "sample_size_as_population",
  rounds: [
    { kind: "marked", put: 20, scoop: 30, hit: 6, thing: "beans", ask: "Chef bets you cannot count the beans. 20 blue ones went in. A scoop of 30 has 6." },
    { kind: "marked", put: 30, scoop: 40, hit: 8, thing: "peas", col: "#6aa84f" },
    { kind: "marked", put: 20, scoop: 50, hit: 5, thing: "noodles", col: "#e9b949" },
    { kind: "marked", put: 40, scoop: 60, hit: 10, thing: "lentils", col: "#d8632b" },
    { alt: [
      { kind: "marked", put: 20, scoop: 40, hit: 5, thing: "beans" },
      { kind: "marked", put: 30, scoop: 50, hit: 10, thing: "peas", col: "#6aa84f" },
      { kind: "marked", put: 30, scoop: 60, hit: 6, thing: "dumplings", col: "#d9a066" }
    ] }
  ],
}));
