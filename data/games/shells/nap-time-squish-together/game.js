// Nap Time: Squish Together. Skill 1.MD.A.2-1.
// Units go end to end and touch: loose pillows have to be pushed together before they are counted.
// Leaving spaces between units (so fewer pillows seem to fit) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "blanket",
  title: "Nap Time: Squish Together",
  emoji: "🐶",
  premise: "Teddy laid the pillows apart! Push them together so nobody gets cold.",
  outro: "Pillows must touch. No spaces, no cold spots.",
  hint: "Drag the elephant so the pillows touch. Then lay more to reach the tail.",
  tag: "leaves_spaces_between_units",
  rounds: [
    { long: 6, loose: true, trap: 4 },
    { long: 5, loose: true, trap: 4 },
    { long: 9, loose: true, trap: 6 },
    { long: 8, loose: true, trap: 6 },
    { alt: [{ long: 10, loose: true, trap: 7 }, { long: 7, loose: true, trap: 5 }, { long: 9, loose: true, trap: 7 }, { long: 6, loose: true, trap: 5 }] },
  ],
}));
