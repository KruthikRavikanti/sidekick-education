// Story Stage: How Many More?. Skill 1.OA.A.1-3.
// "How many more" stories, played as a dance: every puppet that has no partner gets a broom.
// Adding the two groups (6 frogs, 4 rabbits, "10 more") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "stage",
  title: "Story Stage: How Many More?",
  emoji: "🎭",
  premise: "It is a dance! Whoever has no partner dances with a broom. How many brooms?",
  outro: "More means the ones with no partner. Those are the brooms.",
  hint: "Give each one in the top row a partner below. Who is left?",
  tag: "adds_to_compare",
  rounds: [
    { more: [6, 4], trap: 10 },
    { more: [7, 3], trap: 10 },
    { more: [5, 4], trap: 9 },
    { more: [8, 5], trap: 13 },
    { alt: [{ more: [7, 5], trap: 12 }, { more: [6, 2], trap: 8 }, { more: [8, 6], trap: 14 }, { more: [5, 2], trap: 7 }] },
  ],
}));
