// Fainting Pins: Ten for a Strike. Skill 1.OA.C.6-2. Make ten to add: 8 + 6 = 8 + 2 + 4.
// The slip: stop at ten and forget the rest, so 8 + 6 is 10. The pins that are still in the limo poke their noses through the curtain.
Sidekick.game(Sidekick.shell({
  shell: "faintpins",
  title: "Fainting Pins: Ten for a Strike",
  emoji: "🎭",
  premise: "A full rack of ten faints all at once. Strike! But everybody wants to take a bow at the end.",
  outro: "Fill up to ten first. Then add the ones that did not fit.",
  hint: "Ten are in the rack. How many are still in the limo?",
  tag: "stops_at_ten",
  night: "teal",
  rounds: [
    { strike: [9, 4] },
    { strike: [8, 6] },
    { strike: [7, 5] },
    { strike: [9, 8] },
    { alt: [
      { strike: [8, 7] },
      { strike: [7, 9] },
      { strike: [9, 9] }] }
  ],
  spares: [
    { strike: [9, 6] },
    { strike: [8, 8] },
    { strike: [7, 4] }
  ],
}));
