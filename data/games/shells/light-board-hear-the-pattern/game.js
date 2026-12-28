// Light Board: Hear the Pattern. Skill 3.OA.D.9-1. A table is full of patterns: how far it jumps, the last digits, odd and even.
// The known slip: reading the numbers one by one and lighting 21, 22, 23 after 20.
Sidekick.game(Sidekick.shell({
  shell: "lightboard",
  title: "Light Board: Hear the Pattern",
  emoji: "💡",
  premise: "A wall of number bulbs! Find the pattern, light what comes next, and hear it play.",
  outro: "Look for the jump, the last digit, and odd or even.",
  hint: "How far does it jump each time? Look at the colors and the columns too.",
  tag: "no_structure_noticed",
  set: "mint",
  rounds: [
    { next: 4, lit: 5, more: 3 },
    { cols: 5, hint: "Read the last digits out loud: 5, 0, 5, 0. Which columns are those?" },
    { sum: 7, hint: "The 7s make a slide. One step down, one step left." },
    { cols: 4, hint: "4, 8, 12, 16, 20. Which last digits do you see?" },
    { alt: [{ next: 6, lit: 4, more: 3 }, { next: 9, lit: 2, more: 3 }, { cols: 6 }, { sum: 8 }] }
  ],
}));
