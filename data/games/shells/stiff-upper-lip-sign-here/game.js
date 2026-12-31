// Stiff Upper Lip: Sign Here. Skill 7.NS.A.2-3. The distributive property with a negative number outside, a mixed number as two parts, a sum divided by -2, and three factors.
// The mistake: only the first part is multiplied, so -2(3 - 4) becomes -6 - 4 = -10.
Sidekick.game(Sidekick.shell({
  shell: "stiffupperlip",
  title: "Stiff Upper Lip: Sign Here",
  emoji: "📜",
  premise: "He signs with the inky end of his moustache while he chews. Draw his signature first, or he buys a goat.",
  outro: "The number outside goes to every part inside: −2(3 − 4) = −6 + 8.",
  hint: "He chews twice. Does the moustache move with him both times?",
  tag: "minus_number_on_the_first_part_only",
  rounds: [
    { kind: "sign", at: -2, chew: [3, -4] },
    { kind: "sign", at: -3, chew: [2, 0.5], mixed: true, hint: "Two and a half is a 2 and a half. Both go through the moustache." },
    { kind: "sign", div: -2, chew: [8, -6], hint: "Divide each part by −2. Then put the two strokes together." },
    { kind: "two", at: [-2, -3], one: 4, tag: "negative_times_negative_is_negative", hint: "Take any two numbers first. How many times is it turned around?" },
    { alt: [
      { kind: "sign", at: -2, chew: [5, -3] },
      { kind: "sign", at: -3, chew: [-2, 3] },
      { kind: "two", at: [-2, -2], one: 5, tag: "negative_times_negative_is_negative" }
    ] }
  ],
  spares: [
    { kind: "sign", at: -4, chew: [1, -2] },
    { kind: "sign", at: -2, chew: [1, -6] },
    { kind: "sign", at: -2, chew: [3, 0.5], mixed: true },
    { kind: "sign", at: -4, chew: [2, 0.5], mixed: true },
    { kind: "sign", div: -2, chew: [-8, 6] },
    { kind: "sign", div: -2, chew: [10, -6] },
    { kind: "sign", at: -2, chew: [-4, 5] },
    { kind: "two", at: [-2, -3], one: 2.5, tag: "negative_times_negative_is_negative" }
  ]
}));
