// Ferris Wheel: Ten Tens. Skill 3.NBT.A.3-2. Why 7 × 60 is 420: 42 tens is 4 hundreds and 2 tens.
// The known slip: writing 42, the number of cars, not the number of riders.
Sidekick.game(Sidekick.shell({
  shell: "ferriswheel",
  title: "Ferris Wheel: Ten Tens",
  emoji: "🎢",
  premise: "Ten cars of ten fill one big wheel. Send the trains up and spin the number!",
  outro: "Ten tens make a hundred. That is why it works.",
  hint: "A full wheel is 100. How many full wheels? How many cars are left?",
  tag: "tens_written_as_ones",
  sky: "blue",
  rounds: [
    { trade: [5, 30] },
    { trade: [4, 50] },
    { trade: [7, 60] },
    { trade: [5, 20], hint: "5 × 2 tens is ten tens. That is one full wheel." },
    { alt: [{ trade: [6, 90] }, { trade: [8, 70] }, { trade: [9, 40] }] }
  ],
}));
