// Pulse Crew: On the Drop. Skill 6.RP.A.3-3. Constant speed: find the meters for one beat, then go to the drop.
// The known slip: adding instead of using the rate. 6 m in 2 beats, 3 more beats, so 9 m. The lamp fires too soon.
Sidekick.game(Sidekick.shell({
  shell: "pulsecrew",
  title: "Pulse Crew: On the Drop",
  emoji: "🎧",
  premise: "You wire the lights for a sold-out show. Draw the strips so every lamp fires right on the drop.",
  outro: "Meters for one beat, times the beats. That works for any speed.",
  hint: "How far does the pulse get in just ONE beat? Then count beats up to the drop.",
  tag: "added_instead_of_rate",
  rounds: [
    { drop: 4, lamps: [{ from: [2, 3], to: [6, 3], go: 4, in: 2, trap: 6 }] },
    { drop: 5, lamps: [{ from: [1, 5], to: [6, 3], go: 6, in: 2, trap: 9 }], blocks: [[4, 5], [4, 4]] },
    { drop: 4, lamps: [{ from: [0, 1], to: [4, 1], go: 4, in: 2, trap: 6 }, { from: [1, 5], to: [7, 5], go: 9, in: 3 }] },
    { drop: 6, lamps: [{ from: [2, 1], to: [7, 3], go: 5, in: 2, trap: 9 }], blocks: [[5, 1], [5, 2], [3, 4]], hint: "5 m in 2 beats is 2.5 m in one beat. Halves are fine." },
    { alt: [
      { drop: 6, lamps: [{ from: [1, 1], to: [6, 1], go: 3, in: 2, trap: 7 }, { from: [2, 5], to: [8, 5], go: 8, in: 4 }] },
      { drop: 5, lamps: [{ from: [0, 1], to: [4, 1], go: 6, in: 3, trap: 8 }, { from: [2, 5], to: [7, 5], go: 9, in: 3 }] },
      { drop: 4, lamps: [{ from: [5, 1], to: [9, 1], go: 3, in: 1, trap: 6 }, { from: [1, 5], to: [7, 5], go: 5, in: 2 }] }
    ] }
  ],
}));
