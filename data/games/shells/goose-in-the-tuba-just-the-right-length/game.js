// Goose in the Tuba: Just the Right Length. Skill 5.NBT.B.7-1.
// The known slip: lines up the last digits.
Sidekick.game(Sidekick.shell({
  shell: "goosetuba",
  title: "Goose in the Tuba: Just the Right Length",
  emoji: "🪿",
  hall: "red",
  premise: "A goose lives in a giant tuba! Open the right loops of pipe, blow, and he lands on his note.",
  outro: "Line up the points: tenths with tenths, hundredths with hundredths.",
  hint: "Tenths go with tenths. 0.5 is 50 hundredths. 0.05 is only 5.",
  tag: "lines_up_the_last_digits",
  rounds: [
    { base: 1, need: 1.6, loops: [0.5, 0.1, 0.01, 0.06], tap: [0, 1], trap: [0, 2], why: "0.01 is one hundredth. You need one tenth, 0.1." },
    { base: 1, need: 1.92, loops: [0.9, 0.2, 0.02, 0.3], tap: [0, 2], trap: [0, 1], why: "0.9 + 0.2 is 1.1. The 2 in 0.92 is 2 hundredths." },
    { cut: true, base: 0.8, need: 2.13, loops: [0.3, 0.7, 0.07, 0.6, 0.03], tap: [0, 2], trap: [0, 1], why: "2.5 − 2.13 is 0.37. That is 0.3 and 0.07." },
    { base: 1.1, need: 2.4, loops: [0.85, 0.45, 0.9, 0.04, 0.4], tap: [0, 1], trap: [2, 3], why: "0.04 is tiny. 9 tenths and 4 tenths make 1.3." },
    { alt: [
      { base: 1.12, need: 1.92, loops: [0.75, 0.5, 0.05, 0.4], tap: [0, 2], trap: [0, 1] },
      { base: 1.2, need: 2.13, loops: [0.9, 0.3, 0.03, 0.07], tap: [0, 2], trap: [0, 1] },
      { cut: true, base: 0.9, need: 1.8, loops: [0.55, 0.05, 0.5, 0.1, 0.3], tap: [0, 1], trap: [0, 2] },
    ] },
  ],
}));
