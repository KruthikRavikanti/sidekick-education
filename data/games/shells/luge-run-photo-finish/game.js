// Luge Run: Photo Finish. Skill 5.NBT.A.3-2. Compare decimals to thousandths.
// The known slip: the longer number is the bigger one, so 0.405 beats 0.45.
Sidekick.game(Sidekick.shell({
  shell: "luge",
  title: "Luge Run: Photo Finish",
  emoji: "🛷",
  premise: "Two sleds stopped far down the track. Zoom in with three cameras. Who went further?",
  outro: "Look at the biggest place first. Long numbers are not always big.",
  hints: ["Tenths are the big steps. Set them first.", "If the tenths are the same, zoom in and look at the hundredths."],
  tag: "longer_decimal_is_greater",
  rounds: [
    { kind: "race", a: "0.45", b: "0.405" },
    { kind: "race", a: "2.7", b: "2.695" },
    { kind: "race", a: "0.6", b: "0.600" },
    { kind: "race", a: "0.078", b: "0.08" },
    { alt: [{ kind: "race", a: "0.52", b: "0.507" }, { kind: "race", a: "1.398", b: "1.4" }, { kind: "race", a: "0.3", b: "0.064" }] }
  ],
}));
