// Nap Time: Nose to Tail. Skill 1.MD.A.2-2.
// Length as a count of same-size pillows from one end of the pet to the other.
// Going one pillow past the tail is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "blanket",
  title: "Nap Time: Nose to Tail",
  emoji: "💤",
  premise: "A very long pet wants to lie down! Lay pillows from its nose to its tail.",
  outro: "Count the pillows from nose to tail. That is how long it is.",
  hint: "Lay pillows until the last one is under the tail. Then stop!",
  tag: "counts_one_too_many",
  rounds: [
    { long: 4, trap: 5 },
    { long: 6, trap: 7 },
    { long: 9, trap: 10 },
    { long: 7, trap: 6 },
    { alt: [{ long: 11, trap: 12 }, { long: 8, trap: 9 }, { long: 5, trap: 6 }, { long: 10, trap: 11 }] },
  ],
}));
