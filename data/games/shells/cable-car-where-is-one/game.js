// Cable Car: Where Is 1? Skill 3.NF.A.2-3. Place fractions greater than 1 on the number line.
// The mistake: treating the whole line as 1, even when it goes on to 2 or 3.
Sidekick.game(Sidekick.shell({
  shell: "cablecar",
  title: "Cable Car: Where Is 1?",
  emoji: "🚠",
  premise: "Betty the yeti runs the cable car. The line is long! Bring everybody to the right door.",
  outro: "One whole ends at 1. The line can go on after that.",
  hint: "Find the sign that says 1. That is where one whole ends.",
  tag: "whole_line_is_one",
  rounds: [
    { at: [5, 4], to: 2, hint: "One whole goes from 0 to 1. Pull the ruler to the sign 1." },
    { at: [5, 3], to: 3, hint: "One whole goes from 0 to 1. Then ride 5 parts." },
    { jump: [7, 4], to: 3, hint: "Four fourths make 1. Is 7 fourths more than that?" },
    { at: [3, 4], to: 2, hint: "Three fourths is not a whole yet. Where is 1?" },
    { alt: [{ at: [5, 2], to: 3 }, { at: [7, 3], to: 3 }, { at: [7, 6], to: 2 }] }
  ],
  spares: [
    { at: [3, 2], to: 2, hint: "One whole goes from 0 to 1. Then ride 3 parts." },
    { at: [11, 4], to: 3, hint: "One whole goes from 0 to 1. Then ride 11 parts." },
    { at: [5, 6], to: 2, hint: "Five sixths is not a whole yet. Where is 1?" },
    { jump: [4, 3], to: 3, hint: "Three thirds make 1. Is 4 thirds more than that?" },
    { jump: [9, 8], to: 3, hint: "Eight eighths make 1. Is 9 eighths more than that?" }
  ],
}));
