// Choreo: Fan Flip. Skill 8.G.A.1-2. A slide, a turn or a flip never changes an angle.
// The known slip: thinking a flipped angle is something else (140 for 40), or adding the turn to it.
Sidekick.game(Sidekick.shell({
  shell: "choreo",
  title: "Choreo: Fan Flip",
  emoji: "🪭",
  premise: "The crew dances with giant folding fans. Each fold is 10 degrees. Open the landing fan to match.",
  outro: "Slides, turns and flips move an angle. They never open it or close it.",
  hint: "Each fold is 10 degrees. Count the folds on the crew's fan.",
  tag: "move_changes_angle",
  crews: ["🌸", "⭐", "🔥", "🌊", "🌙", "🍉"],
  rounds: [
    { fan: 40, at: [-2, -2], base: 110, move: { flip: "v", at: 0 }, trap: 140 },
    { fan: 60, at: [-3, 1], base: 0, move: { turn: -90, at: [0, -1] }, trap: 150, why: "The turn is 90 degrees. The fan is not. It stays as open as it was." },
    { fan: 130, at: [-1, 2], base: 20, move: { flip: "h", at: 0 }, trap: 50, why: "Upside down is still the same fan. Count the folds." },
    { fan: 90, at: [-4, 1], base: 45, move: { slide: [7, -4] }, trap: 160, why: "It slid 7 tiles. That moved the fan. It did not open it." },
    { alt: [
      { fan: 70, at: [2, -1], base: 0, move: { flip: "v", at: 0 }, trap: 110 },
      { fan: 110, at: [-2, 2], base: 30, move: { turn: 180, at: [0, 0] }, trap: 70 },
      { fan: 50, at: [2, 2], base: 0, move: { turn: 90, at: [0, 0] }, trap: 140 }
    ] }
  ],
}));
