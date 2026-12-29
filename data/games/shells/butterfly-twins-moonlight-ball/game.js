// Butterfly Twins: Moonlight Ball. Skill 2.OA.C.3-3. The ones digit tells if a number is odd or even, because every ten is five pairs.
// The known slip: looking at the tens digit, so 16 looks odd because of the 1.
Sidekick.game(Sidekick.shell({
  shell: "butterflytwins",
  time: "night",
  title: "Butterfly Twins: Moonlight Ball",
  emoji: "🌙",
  premise: "The guests dance in twos. If one is left alone, Boing must dance! Which digit tells you?",
  outro: "Tens are always pairs. The ones digit tells odd or even.",
  hint: "Tens are always in pairs. Open the ones lantern and pair those guests.",
  tag: "uses_tens_digit_for_odd_or_even",
  rounds: [
    { kind: "ball", n: 16 },
    { kind: "ball", n: 27 },
    { kind: "ball", n: 30, hint: "The ones digit is 0. Is anybody left alone?" },
    { kind: "ball", n: 45 },
    { alt: [{ kind: "ball", n: 58 }, { kind: "ball", n: 61 }, { kind: "ball", n: 89 }] }
  ],
}));
