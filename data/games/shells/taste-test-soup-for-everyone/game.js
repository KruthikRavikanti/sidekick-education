// Taste Test: Soup for Everyone. Skill 7.SP.A.2-1. Use the share in a sample to estimate the number in the whole group.
// The known slip: using the count in the sample as the count for everybody.
Sidekick.game(Sidekick.shell({
  shell: "tastetest",
  title: "Taste Test: Soup for Everyone",
  emoji: "🍅",
  premise: "You asked a few students. Now cook for the whole school: not one bowl short, no soup on the ceiling.",
  outro: "Keep the share the same. A quarter of the sample means about a quarter of everybody.",
  hint: "What part of the small glass is full? Fill the same part of the big vat.",
  tag: "sample_count_as_population",
  rounds: [
    { kind: "scale", hit: 10, of: 40, all: 600, step: 10, soup: "#e4572e" },
    { kind: "scale", hit: 6, of: 30, all: 1000, step: 2, soup: "#6aa84f", ask: "6 of 30 tasters want pea soup. Cook for all 1,000." },
    { kind: "scale", hit: 15, of: 50, all: 800, step: 5, soup: "#c2417c", ask: "15 of 50 students asked want beet soup. Cook for all 800." },
    { kind: "scale", hit: 21, of: 30, all: 900, step: 3, snap: 45, soup: "#f08a24", ask: "21 of 30 tasters want pumpkin soup. Cook for all 900." },
    { alt: [
      { kind: "scale", hit: 12, of: 30, all: 500, step: 1, snap: 25, soup: "#e4572e", ask: "12 of 30 tasters want tomato soup. Cook for all 500." },
      { kind: "scale", hit: 9, of: 60, all: 400, step: 1, soup: "#6aa84f", ask: "9 of 60 students asked want pea soup. Cook for all 400." },
      { kind: "scale", hit: 30, of: 40, all: 1200, step: 10, snap: 60, soup: "#c2417c", ask: "30 of 40 students asked want beet soup. Cook for all 1,200." }
    ] }
  ],
}));
