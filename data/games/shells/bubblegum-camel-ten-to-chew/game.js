// Bubblegum Camel: Ten to Chew. Skill 2.NBT.B.7-1. Add 3-digit numbers: ten ones make a ten, ten tens make a hundred.
// The known slip: a 2-digit sum is written in one place (358 + 276 = 51214).
Sidekick.game(Sidekick.shell({
  shell: "gumcamel",
  title: "Bubblegum Camel: Ten to Chew",
  emoji: "🐪",
  premise: "Camilla sells gum in the desert. She chews ten and blows one big one. The sign must be right!",
  outro: "Each place holds one digit. Ten ones make a new ten, and ten tens make a new hundred.",
  hint: "Is there a shelf with ten or more? Swipe ten of them up to Camilla.",
  tag: "writes_two_digits_in_one_place",
  rounds: [
    { kind: "add", a: 245, b: 138 },
    { kind: "add", a: 364, b: 258 },
    { kind: "add", a: 465, b: 72 },
    { kind: "add", a: 467, b: 235, hint: "A new bubble can make ten bubbles. Look again!" },
    { alt: [
      { kind: "add", a: 478, b: 356 },
      { kind: "add", a: 176, b: 548 },
      { kind: "add", a: 582, b: 256 }
    ] }
  ],
  spares: [
    { kind: "add", a: 295, b: 367 },
    { kind: "add", a: 416, b: 257 },
    { kind: "add", a: 328, b: 164 },
    { kind: "add", a: 187, b: 246 },
    { kind: "add", a: 559, b: 163 },
    { kind: "add", a: 372, b: 485 },
    { kind: "add", a: 261, b: 197 },
    { kind: "add", a: 348, b: 156 },
    { kind: "add", a: 526, b: 279 }
  ]
}));
