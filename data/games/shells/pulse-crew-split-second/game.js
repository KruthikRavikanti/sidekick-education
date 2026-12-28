// Pulse Crew: Split Second. Skill 7.RP.A.1-1. A unit rate from two fractions: 1/2 m in 1/4 beat is 2 m in one beat.
// The known slip: not dividing by the part of a beat, so 1/2 m is used for a whole beat. The lamp fires far too soon.
Sidekick.game(Sidekick.shell({
  shell: "pulsecrew",
  title: "Pulse Crew: Split Second",
  emoji: "🎚️",
  premise: "The new pulses are measured in parts of a beat. Work out the real speed, then wire the show.",
  outro: "Divide by the part of a beat. That gives you one whole beat.",
  hint: "How many of those parts fit into one whole beat? The pulse runs that many times as far.",
  tag: "did_not_divide_by_the_fraction",
  rounds: [
    { drop: 4, lamps: [{ from: [4, 3], to: [6, 3], go: "1/2", in: "1/4", trap: 2 }] },
    { drop: 4, lamps: [{ from: [2, 4], to: [6, 4], go: "3/2", in: "1/2", trap: 6 }], blocks: [[4, 4], [4, 5]] },
    { drop: 3, lamps: [{ from: [1, 1], to: [3, 1], go: "2/3", in: "1/6", trap: 2 }, { from: [3, 5], to: [8, 5], go: "3/4", in: "1/4" }] },
    { drop: 4, lamps: [{ from: [3, 2], to: [7, 2], go: "3/2", in: "3/4", trap: 6 }], blocks: [[5, 2], [5, 3]], hint: "3/2 ÷ 3/4. How many 3/4s fit into 3/2?" },
    { alt: [
      { drop: 4, lamps: [{ from: [1, 1], to: [3, 1], go: "1/2", in: "1/8", trap: 2 }, { from: [2, 5], to: [6, 5], go: "3/2", in: "3/4" }] },
      { drop: 6, lamps: [{ from: [1, 1], to: [5, 1], go: "2/3", in: "1/3", trap: 4 }, { from: [3, 5], to: [8, 5], go: "3/4", in: "1/2" }] },
      { drop: 4, lamps: [{ from: [0, 1], to: [8, 1], go: "5/2", in: "1/2", trap: 10 }, { from: [2, 5], to: [6, 5], go: "1/2", in: "1/4" }] }
    ] }
  ],
}));
