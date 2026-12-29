// Whale Band: The Missing Place. Skill 3.OA.A.4-1. Find the unknown factor in 8 × ? = 48.
// The known slip: working with 8 and 48 as if they had to be added, taken away or multiplied.
Sidekick.game(Sidekick.shell({
  shell: "whaleband",
  title: "Whale Band: The Missing Place",
  emoji: "🐳",
  premise: "A frog band balances on a whale! Find the place where they pull just as hard as the walrus.",
  outro: "8 × ? = 48 asks: how many eights make 48?",
  hint: "Count up by the number of frogs until you reach the walrus.",
  tag: "unknown_factor_guess",
  sky: "noon",
  rounds: [
    { walrus: 12, right: [[3, 0]], trap: 5, story: "The walrus pulls like 12. Where do 3 frogs hold him?" },
    { walrus: 48, right: [[8, 0]], trap: 5, story: "8 drummers against a big walrus. Where do they stand?" },
    { walrus: 63, right: [[0, 7]], trap: 8, story: "Only place 7 is dry! How many frogs must climb on?" },
    { walrus: 54, right: [[6, 0]], trap: 8, story: "6 trumpets want to play. Where do they stand?" },
    { alt: [{ walrus: 56, right: [[8, 0]], trap: 6, story: "8 frogs for the last song. Where do they stand?" }, { walrus: 72, right: [[0, 8]], trap: 7, story: "All on place 8! How many frogs must climb on?" }, { walrus: 42, right: [[7, 0]], trap: 5, story: "7 frogs for the last song. Where do they stand?" }] },
  ],
}));
