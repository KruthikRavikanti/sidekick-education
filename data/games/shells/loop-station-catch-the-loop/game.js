// Loop Station: Catch the Loop. Skill 7.NS.A.2-4. Long division writes the decimal one digit at a time. A leftover of 0 ends it. A leftover that comes back makes it loop.
// The known slip: thinking 1/3 is exactly 0.3.
Sidekick.game(Sidekick.shell({
  shell: "loopstation",
  title: "Loop Station: Catch the Loop",
  emoji: "🎹",
  premise: "Every fraction hides a tune. Print it one digit at a time, and find out if it ends or loops forever.",
  outro: "A leftover of 0 ends the decimal. A leftover that comes back makes it loop.",
  hints: ["Light every full bar, then print. The beats that do not fill a bar are left over.", "Watch the wheel. Did this leftover come up before?"],
  tag: "third_is_exactly_point_three",
  rounds: [
    { kind: "write", a: 1, b: 3, trap: { cut: 1 } },
    { kind: "write", a: 3, b: 8, trap: { cut: 2 } },
    { kind: "write", a: 1, b: 7, trap: { cut: 2 } },
    { kind: "write", a: 5, b: 6, trap: { cut: 2 } },
    { alt: [{ kind: "write", a: 3, b: 11, trap: { cut: 2 } }, { kind: "write", a: 1, b: 6, trap: { cut: 2 } }, { kind: "write", a: 5, b: 8, trap: { cut: 2 } }] }
  ],
}));
