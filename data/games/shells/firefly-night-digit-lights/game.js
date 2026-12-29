// Firefly Night: Digit Lights. Skill 1.NBT.B.2-2. 11 to 19 are one ten and some ones.
// The known slip: the 1 in 15 means one.
Sidekick.game(Sidekick.shell({
  shell: "firefly",
  title: "Firefly Night: Digit Lights",
  emoji: "🌟",
  sky: "moon",
  premise: "Two digits glow in the sky. Give each one the light it is worth!",
  outro: "In 15 the 1 is one ten, and the 5 is five ones.",
  hint: "The first digit counts tens. One ten is ten fireflies.",
  tag: "one_in_teen_means_one",
  rounds: [
    { kind: "digits", n: 15, trap: 1 },
    { kind: "digits", n: 18, trap: 1 },
    { kind: "digits", n: 11, trap: 1, why: "The first 1 is a ten. The second 1 is a one." },
    { kind: "digits", n: 13, trap: 1 },
    { alt: [
      { kind: "digits", n: 17, trap: 1 },
      { kind: "digits", n: 14, trap: 1 },
      { kind: "digits", n: 19, trap: 1 }
    ] }
  ],
}));
