// Bo and Flo: Share the Balls. Skill K.OA.A.3-1. One number can be split into two parts in many ways.
// The known slip: thinking a number has only one split, or adding the two numbers that are shown (5 = 3 + 8).
Sidekick.game(Sidekick.shell({
  shell: "boandflo",
  title: "Bo and Flo: Share the Balls",
  emoji: "🦭",
  sky: "day",
  premise: "Bo and Flo juggle on the pier. Flick the balls to them and find new ways to share!",
  outro: "You can split one number in many ways.",
  hint: "Move one ball from Bo to Flo. That is a new way!",
  tag: "only_one_split",
  rounds: [
    { share: 5, trap: [2, 1] },
    { share: 5, done: [[4, 1]], trap: "same" },
    { share: 5, done: [[4, 1], [2, 3]], trap: "same" },
    { hat: 5, show: 3, trap: 8, teach: 1, hint: "Bo has 3. Count on until you get to 5." },
    { alt: [{ hat: 6, show: 4, trap: 10 }, { hat: 7, show: 5, trap: 7 }, { hat: 8, show: 3, trap: 8 }] },
  ],
}));
