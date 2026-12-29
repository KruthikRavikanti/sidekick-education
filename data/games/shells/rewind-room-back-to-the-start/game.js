// Rewind Room: Back to the Start. Skill 2.NBT.B.5-3. Take away jumps back, adding brings you home.
// The known slip: "it looks right", without adding.
Sidekick.game(Sidekick.shell({
  shell: "rewindroom",
  title: "Rewind Room: Back to the Start",
  emoji: "📽️",
  premise: "He jumped back and landed on THE END. Is that true? Rewind the film!",
  outro: "Adding brings you back. If you do not land at the start, check the ending!",
  hint: "Rewind as far as he jumped. Does he land on START?",
  tag: "does_not_check",
  hall: "red",
  rounds: [
    { kind: "reel", a: 63, b: 28, says: 35 },
    { kind: "reel", a: 70, b: 26, says: 54 },
    { kind: "reel", a: 90, b: 37, says: 53 },
    { kind: "reel", a: 64, b: 38, says: 34 },
    { alt: [
      { kind: "reel", a: 72, b: 45, says: 33 },
      { kind: "reel", a: 80, b: 34, says: 56 },
      { kind: "reel", a: 61, b: 29, says: 48 },
    ] },
  ],
}));
