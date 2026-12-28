// Beanstalk: How Many Copies? Skill 4.OA.A.2-2. How many times as tall is a question about copies, so divide.
// The known slip: subtracts (21 for 28 and 7).
Sidekick.game(Sidekick.shell({
  shell: "beanstalk",
  title: "Beanstalk: How Many Copies?",
  emoji: "🫘",
  premise: "One bean is small, one is very tall. Stack small ones until they are the same height!",
  outro: "How many times as many? Count the copies. That is dividing.",
  hint: "How many small beans fit in the tall one?",
  tag: "subtracts_to_compare",
  sky: "mint",
  friends: ["🐛", "🦋", "🐸", "🐞", "🐌", "🐝"],
  rounds: [
    { tall: 28, of: 7, trap: 21 },
    { tall: 45, of: 9, trap: 36, names: ["Al", "Mo"], ask: "Mo has 45 cards. Al has 9. Mo has how many times as many?", hint: "How many nines are in 45?" },
    { tall: 24, of: 3, trap: 21, names: ["blue", "red"], ask: "The red rope is 24 feet. Blue is 3. How many times as long?", hint: "Count by threes until you reach 24." },
    { tall: 36, of: 6, trap: 30, names: ["mouse", "cat"], ask: "The cat jumps 36 inches. The mouse jumps 6. How many times as far?", hint: "How many sixes are in 36?" },
    { alt: [{ tall: 35, of: 5, trap: 30 }, { tall: 32, of: 8, trap: 24, names: ["Bo", "Zoe"], ask: "Zoe has 32 stickers. Bo has 8. Zoe has how many times as many?" }, { tall: 42, of: 7, trap: 35, names: ["cup", "pail"], ask: "The pail holds 42 beans. The cup holds 7. How many times as many?" }] },
  ],
}));
