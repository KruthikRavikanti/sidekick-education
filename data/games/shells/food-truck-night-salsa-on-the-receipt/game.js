// Food Truck Night: Salsa on the Receipt. Skill 7.NS.A.3-2. A quick estimate tells the sign and the size, so the right total can be put back together.
// The known slip: accepting a positive answer or a size that makes no sense.
Sidekick.game(Sidekick.shell({
  shell: "foodtruck",
  title: "Food Truck Night: Salsa on the Receipt",
  emoji: "🌶️",
  premise: "Salsa got on the printer. It hid the sign and the decimal point. Use a quick estimate to put them back.",
  outro: "Round first. Your estimate tells you the sign and the size.",
  hints: ["Tap both numbers to round them. What is that, about?", "Set the sign first. Then move the point until the size is close."],
  tag: "accepts_unreasonable_sign_or_size",
  rounds: [
    { kind: "salsa", x: -3.9, op: "×", y: 5.2, about: [-4, 5], trap: 20.28 },
    { kind: "salsa", x: -40.5, op: "−", y: 44.8, about: [-40, 45], trap: 85.3 },
    { kind: "salsa", x: -31.2, op: "÷", y: 4, about: [-32, 4], trap: -78 },
    { kind: "salsa", x: -6.1, op: "×", y: -2.9, about: [-6, -3], trap: -17.69 },
    { alt: [{ kind: "salsa", x: 4.8, op: "×", y: -19.5, about: [5, -20], trap: 93.6 }, { kind: "salsa", x: -12.3, op: "×", y: 7.9, about: [-12, 8], trap: 97.17 }, { kind: "salsa", x: 18.9, op: "−", y: 60.4, about: [20, 60], trap: 41.5 }] }
  ],
}));
