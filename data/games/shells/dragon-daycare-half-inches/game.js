// Dragon Daycare: Half Inches. Skill 3.MD.B.4-1.
// Reading a ruler to the nearest half inch: the ruler has a small mark between the whole numbers and the sleeping mat rolls out in halves.
// The known slip: counting every mark as a whole inch
Sidekick.game(Sidekick.shell({
  shell: "dragon",
  title: "Dragon Daycare: Half Inches",
  emoji: "🐲",
  premise: "Camping with baby dragons! Some of them end between two numbers. Measure to the half inch.",
  outro: "The small mark between two numbers is half an inch.",
  hint: "Count the whole inches first. Then is there half an inch more?",
  tag: "counts_marks_as_inches",
  place: "camp",
  rounds: [
    { long: 3.5, start: 0, step: 0.5, trap: 7 },
    { long: 2.5, start: 1, step: 0.5, trap: 5 },
    { long: 4.5, start: 0, step: 0.5, trap: 9 },
    { long: 5.5, start: 2, step: 0.5, trap: 7.5 },
    { alt: [{ long: 1.5, start: 0, step: 0.5, trap: 3 }, { long: 3.5, start: 2, step: 0.5, trap: 7 }, { long: 4.5, start: 1, step: 0.5, trap: 9 }, { long: 2.5, start: 3, step: 0.5, trap: 5 }] },
  ],
}));
