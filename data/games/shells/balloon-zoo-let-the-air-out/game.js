// Balloon Zoo: Let the Air Out. Skill 5.NF.B.5-2. Times 1/4 leaves only 1/4 there: 1/4 × 8 = 2.
// The slip: reading 1/4 × 8 as taking a fourth away, so 6.
Sidekick.game(Sidekick.shell({
  shell: "balloonzoo",
  sky: "evening",
  title: "Balloon Zoo: Let the Air Out",
  emoji: "🐘",
  premise: "The balloon animals are too big for bed. Let air out until each one is just right!",
  outro: "Times one fourth means only one fourth is still there. The answer is smaller.",
  hint: "Split it into equal parts. How many of the parts stay?",
  tag: "times_a_part_as_take_it_away",
  rounds: [
    { dog: 10, by: [1, 5], ask: "This dog is 10 puffs long. Make it {1/5} times as long." },
    { bunch: 12, by: [1, 3], ask: "Milo holds 12 balloons. He needs {1/3} times as many." },
    { tall: 9, by: [1, 3], ask: "Ella is 9 feet tall. Make her {1/3} times as tall." },
    { dog: 12, by: [1, 4], done: true, ask: "12 puffs, times {1/4}. Bear says he is done. Mend it!" },
    { alt: [
      { bunch: 20, by: [1, 4], ask: "Milo holds 20 balloons. He needs {1/4} times as many." },
      { bunch: 10, by: [3, 5], ask: "Milo holds 10 balloons. He needs {3/5} times as many." },
      { bunch: 12, by: [2, 3], ask: "Milo holds 12 balloons. He needs {2/3} times as many." }
    ] }
  ],
  spares: [
    { dog: 8, by: [1, 4], ask: "This dog is 8 puffs long. Make it {1/4} times as long." },
    { dog: 12, by: [3, 4], ask: "This dog is 12 puffs long. Make it {3/4} times as long." },
    { dog: 10, by: [2, 5], done: true, ask: "10 puffs, times {2/5}. Bear says he is done. Mend it!" },
    { dog: 12, by: [5, 6], ask: "This dog is 12 puffs long. Make it {5/6} times as long." },
    { bunch: 18, by: [1, 6], ask: "Milo holds 18 balloons. He needs {1/6} times as many." },
    { bunch: 14, by: [1, 7], ask: "Milo holds 14 balloons. He needs {1/7} times as many." },
    { tall: 12, by: [1, 4], ask: "Ella is 12 feet tall. Make her {1/4} times as tall." },
    { tall: 8, by: [3, 4], ask: "Ella is 8 feet tall. Make her {3/4} times as tall." }
  ],
}));
