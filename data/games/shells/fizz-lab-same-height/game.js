// Fizz Lab: Same Height. Skill 3.NF.A.3-1. Equal fractions name the same amount and the same point.
// The known slip: thinking 2/4 is bigger than 1/2 because its numbers are bigger.
Sidekick.game(Sidekick.shell({
  shell: "fizzlab",
  air: "mint",
  title: "Fizz Lab: Same Height",
  emoji: "🧪",
  premise: "Two tubes, different marks. Pour until the duck can swim straight across!",
  outro: "Different names, same height. That is what equal fractions are.",
  hint: "Look at how high the fizz is, not at the size of the numbers.",
  tag: "bigger_numbers_are_more",
  rounds: [
    { pour: [1, 2], into: 4, trap: 1 },
    { pour: [2, 3], into: 6, trap: 2 },
    { pour: [1, 2], into: 8, trap: 1, flat: true, hint: "Where does the top tube end? Fill the other to the same point." },
    { pour: [3, 4], into: 8, trap: 3, wrap: true, hint: "Cut every fourth into two eighths. How many is that?" },
    { alt: [{ pour: [1, 3], into: 6, trap: 1, wrap: true }, { pour: [6, 8], into: 4, trap: 4, wrap: true }, { pour: [4, 6], into: 3, trap: 3, wrap: true }] }
  ],
}));
