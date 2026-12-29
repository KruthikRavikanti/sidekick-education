// Beanstalk: Times as Tall. Skill 4.OA.A.2-1. 4 times as tall means 4 whole copies, not 4 more.
// The known slip: adds the numbers (10 for 4 times as many as 6).
Sidekick.game(Sidekick.shell({
  shell: "beanstalk",
  title: "Beanstalk: Times as Tall",
  emoji: "☁️",
  premise: "Slide the cloud to where the bean will stop. Then watch it grow, one copy at a time!",
  outro: "4 times as many means 4 whole copies. Multiply!",
  hint: "Stack whole copies of the small bean and count.",
  tag: "adds_instead_of_times",
  sky: "dawn",
  friends: ["🐸", "🐞", "🐌", "🐝", "🦋", "🐛"],
  rounds: [
    { small: 6, times: 4, max: 30, trap: 10 },
    { small: 5, times: 3, max: 20, trap: 8, names: ["pen", "book"], ask: "A pen costs 5 dollars. A book costs 3 times as much. How much?", hint: "3 copies of 5 dollars." },
    { small: 7, times: 5, max: 40, trap: 12, names: ["Jay", "Kim"], ask: "Jay has 7 shells. Kim has 5 times as many. How many?", hint: "Count by sevens, 5 times." },
    { small: 9, times: 4, max: 40, trap: 13, names: ["cub", "bear"], ask: "The cub ate 9 berries. The bear ate 4 times as many. How many?", hint: "9, 18, 27, and one more nine." },
    { alt: [{ small: 8, times: 4, max: 40, trap: 12 }, { small: 6, times: 6, max: 40, trap: 12, names: ["Mo", "Ana"], ask: "Mo has 6 marbles. Ana has 6 times as many. How many?" }, { small: 4, times: 7, max: 40, trap: 11, names: ["pen", "bag"], ask: "A pen costs 4 dollars. A bag costs 7 times as much. How much?" }] },
  ],
}));
