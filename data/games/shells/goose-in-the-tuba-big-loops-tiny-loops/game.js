// Goose in the Tuba: Big Loops, Tiny Loops. Skill 4.NF.C.5-2.
// The known slip: adds tenths and hundredths as is.
Sidekick.game(Sidekick.shell({
  shell: "goosetuba",
  title: "Goose in the Tuba: Big Loops, Tiny Loops",
  emoji: "🎵",
  hall: "blue",
  premise: "Some loops of the tuba are huge. Some are tiny! Open the right ones and blow the goose out.",
  outro: "A tenth is 10 hundredths. So 3/10 + 4/100 is 34/100.",
  hint: "Turn tenths into hundredths first: 3/10 is 30/100.",
  tag: "adds_tenths_and_hundredths_as_is",
  rounds: [
    { more: "34/100", base: 1.26, loops: ["3/10", "4/100", "4/10", "3/100"], tap: [0, 1], trap: [2, 3], why: "3/10 is 30/100. Then 4/100 more makes 34/100." },
    { more: "7/100", base: 1.85, loops: ["3/10", "4/100", "3/100", "4/10"], tap: [1, 2], trap: [0, 1], why: "3/10 is 30/100, so 3/10 and 4/100 is 34/100." },
    { more: "30/100", base: 1.5, loops: ["5/10", "25/100", "5/100", "4/10"], tap: [1, 2], trap: [0, 1], why: "5/10 is 50/100. With 25/100 that makes 75/100." },
    { more: "75/100", base: 1.38, loops: ["7/100", "7/10", "5/10", "5/100", "25/100"], tap: [1, 3], trap: [0, 2], why: "7/10 is 70/100. Then you need 5/100 more." },
    { alt: [
      { more: "62/100", base: 1.78, loops: ["2/10", "6/10", "6/100", "2/100"], tap: [1, 3], trap: [0, 2] },
      { more: "9/100", base: 1.71, loops: ["6/10", "3/100", "6/100", "3/10"], tap: [1, 2], trap: [0, 1] },
      { more: "48/100", base: 1.44, loops: ["8/10", "4/10", "4/100", "8/100", "3/100"], tap: [1, 3], trap: [0, 2] },
    ] },
  ],
}));
