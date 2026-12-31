// Fainting Pins: Printed Too Early. Skill 1.OA.C.6-1. Add and take away within 10.
// The slip: minus is read as plus, so 7 - 3 is 10. In the show the minus makes pins faint, and the extra stars fall off the front page.
Sidekick.game(Sidekick.shell({
  shell: "faintpins",
  title: "Fainting Pins: Printed Too Early",
  emoji: "🎳",
  premise: "The paper is printed before the show. Read the script and stamp the pins that will still stand!",
  outro: "Look at the sign first. Plus brings more, minus takes some away.",
  hint: "Look at the sign first. Do pins run in, or do they faint?",
  tag: "minus_read_as_plus",
  rounds: [
    { show: [7, -3] },
    { show: [7, 3], tag: "plus_read_as_minus" },
    { show: [4, 3, -2], hint: "Do one sign after the other. What does each one do?" },
    { show: [9, -6], shut: true },
    { alt: [
      { show: [5, 4, -1], shut: true },
      { show: [6, 2], shut: true, tag: "plus_read_as_minus" },
      { show: [3, 7, -3], shut: true }] }
  ],
  spares: [
    { show: [6, -1] },
    { show: [5, 3], tag: "plus_read_as_minus" },
    { show: [8, -2] },
    { show: [10, -5] },
    { show: [2, 6, -4], hint: "Do one sign after the other. What does each one do?" },
    { show: [8, -5, 1], hint: "Do one sign after the other. What does each one do?" }
  ],
}));
