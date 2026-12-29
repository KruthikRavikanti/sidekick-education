// Dino Parade: Turtle Stones. Skill K.CC.A.2-1. Count on from any number, not from 1.
// The known slip: going back to 1 first.
Sidekick.game(Sidekick.shell({
  shell: "dinoparade",
  title: "Dino Parade: Turtle Stones",
  emoji: "🐢",
  premise: "Baby dino wants to cross the river. The turtles are stepping stones. Keep counting from where she is!",
  outro: "You can start counting anywhere. No need to go back to 1.",
  hint: "Say the number she stands on. Which number do you say next?",
  tag: "restarts_at_one",
  place: "river",
  rounds: [
    { swim: 3, n: 3, also: [1, 2], trap: [1, 2, 4] },
    { swim: 7, n: 4, also: [1, 2], trap: [1, 2, 8, 9] },
    { swim: 14, n: 4, also: [1, 2, 3], trap: [1, 2, 3, 15] },
    { swim: 9, n: 4, also: [1, 2, 8], trap: [1, 2, 10, 11] },
    { alt: [
      { swim: 6, n: 4, also: [1, 2, 3], trap: [1, 2, 3, 7] },
      { swim: 12, n: 4, also: [1, 2, 3], trap: [1, 2, 3, 13] },
      { swim: 15, n: 4, also: [1, 2, 3], trap: [1, 2, 3, 16] }
    ] }
  ],
}));
