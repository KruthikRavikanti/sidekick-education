// Bo and Flo: Pups and the Hat. Skill K.OA.A.5-1. Addition facts within 5, known without counting every ball.
// The known slip: counting everything from 1. The balls are hidden, so counting on from the first number is what helps.
Sidekick.game(Sidekick.shell({
  shell: "boandflo",
  title: "Bo and Flo: Pups and the Hat",
  emoji: "🎩",
  sky: "dawn",
  premise: "Two balls and three balls go in the magic hat. Call one pup to catch each ball!",
  outro: "Start with the big number. Then count on.",
  hint: "Say the big number. Count on for the other one.",
  tag: "counts_all_from_one",
  rounds: [
    { pups: [2, 2], start: 2, trap: 3 },
    { pups: [1, 4], trap: 4 },
    { pups: [4, 0], trap: 5, hint: "Flo put in zero. Zero means no more balls." },
    { pups: [2, 3], trap: 4 },
    { alt: [{ pups: [3, 2], trap: 4 }, { pups: [4, 1], trap: 4 }, { pups: [1, 3], trap: 3 }] },
  ],
}));
