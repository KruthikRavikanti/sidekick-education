// Stair Castle: Flags in the Clouds. Skill 4.OA.C.5-2. Find what the rule does not say: all odd, all even, or taking turns.
// The known slip: it adds 3, and nothing else to see.
Sidekick.game(Sidekick.shell({
  shell: "staircastle",
  title: "Stair Castle: Flags in the Clouds",
  emoji: "🚩",
  premise: "Some towers are hiding in the clouds. Will they be odd or even? Hang the flags first, then look!",
  outro: "Adding an even number keeps it. Adding an odd number flips it.",
  hint: "Look at the tops: flat, pointy, flat, pointy? What comes next?",
  tag: "nothing_beyond_the_rule",
  sky: "snow",
  rounds: [
    { hide: "+4", start: 3, show: 4, n: 3 },
    { hide: "+3", start: 1, show: 4, n: 3 },
    { hide: "+6", start: 2, show: 4, n: 2 },
    { hide: "x2", start: 3, show: 3, n: 2, hint: "3 is odd. 6 is even. 12 is even. What do doubles always make?" },
    { alt: [{ hide: "+3", start: 6, show: 4, n: 3 }, { hide: "+5", start: 4, show: 4, n: 3 }, { hide: "+2", start: 9, show: 4, n: 3 }, { hide: "x2", start: 1, show: 4, n: 2 }] }
  ],
}));
