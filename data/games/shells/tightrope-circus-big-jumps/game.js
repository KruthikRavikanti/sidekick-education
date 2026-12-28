// Tightrope Circus: Big Jumps. Skill 2.MD.B.5-2. Use a drawing like a ruler to add and take away lengths. The known slip: a drawing without a scale.
Sidekick.game(Sidekick.shell({
  shell: "tightrope",
  title: "Tightrope Circus: Big Jumps",
  emoji: "🐘",
  premise: "Ella jumps along the rope. Big jumps are 10, small jumps are 1. Where does she land?",
  outro: "A number line is like a ruler. A jump of 10 is ten times a jump of 1.",
  hint: "First the big jumps of 10. Then the small jumps of 1.",
  tag: "draws_without_a_scale",
  tent: "#2b2f6b",
  rounds: [
    { jump: [24, 13], line: [0, 40], trap: 28 },
    { jump: [26, 38], line: [0, 70], trap: 37, ask: "Ella rolls out 26 inches of rope, then 38 more. How long is it?" },
    { jump: [45, 18], line: [0, 50], back: true, trap: 36, hint: "Jump back 10 once. Then jump back 1, eight times." },
    { jump: [62, 25], line: [0, 70], back: true, trap: 55, ask: "The mice ate 25 inches of a 62 inch rope. Jump back!", hint: "Jump back 10 two times. Then five small jumps back." },
    { alt: [{ jump: [37, 46], line: [0, 90], trap: 47 }, { jump: [35, 27], line: [0, 70], trap: 44 }, { jump: [74, 36], line: [0, 80], back: true, trap: 65 }] }
  ],
}));
