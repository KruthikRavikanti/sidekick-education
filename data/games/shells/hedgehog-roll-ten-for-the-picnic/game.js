// Hedgehog Roll: Ten for the Picnic. Skill K.OA.A.4-2. He has some berries already. Find the rest to make ten.
// The known slip: guessing instead of counting up to 10.
Sidekick.game(Sidekick.shell({
  shell: "hedgehog",
  title: "Hedgehog Roll: Ten for the Picnic",
  emoji: "🍓",
  premise: "Ten plates, and Prickles has only a few berries. Roll through the rest!",
  outro: "Count the empty plates. That is the partner that makes ten.",
  hint: "How many plates are still empty?",
  tag: "guesses_the_partner",
  season: "spring",
  rounds: [
    { start: 6, goal: 10, patches: [4, 5, 3, 2, 1, 6], way: [4], trap: [5], food: "cake" },
    { start: 9, goal: 10, patches: [5, 2, 1, 3, 4, 6], way: [1], trap: [5], food: "pie" },
    { start: 3, goal: 10, patches: [5, 7, 2, 6, 4, 8], way: [7], trap: [5], food: "jam" },
    { start: 5, goal: 10, patches: [4, 3, 2, 6, 8, 7], way: [3, 2], trap: [4], food: "cupcakes" },
    { alt: [
      { start: 2, goal: 10, patches: [5, 8, 7, 4, 9, 6], way: [8], trap: [5], food: "cake" },
      { start: 4, goal: 10, patches: [5, 6, 3, 8, 7, 2], way: [6], trap: [5], food: "pie" },
      { start: 1, goal: 10, patches: [5, 9, 6, 8, 7, 2], way: [9], trap: [5], food: "jam" },
    ] },
  ],
}));
