// Rewind Room: Find the Frame. Skill 3.NBT.A.2-3. Check with adding, one jump at a time.
// The known slip: "I think so", without checking.
Sidekick.game(Sidekick.shell({
  shell: "rewindroom",
  title: "Rewind Room: Find the Frame",
  emoji: "🎞️",
  premise: "Did he forget a jump? Rewind the film jump by jump and catch it!",
  outro: "Add back every jump. The one that does not fit is the one to fix.",
  hint: "Rewind all three jumps. Which sum is not the number on its left?",
  tag: "does_not_check",
  hall: "blue",
  rounds: [
    { kind: "splice", jumps: [200, 50, 6], film: [731, 531, 531, 525] },
    { kind: "splice", jumps: [200, 70, 8], film: [604, 404, 334, 326] },
    { kind: "splice", jumps: [100, 20, 8], film: [640, 540, 520, 518] },
    { kind: "splice", jumps: [400, 30, 5], film: [900, 600, 570, 565] },
    { alt: [
      { kind: "splice", jumps: [200, 40, 6], film: [503, 303, 303, 297] },
      { kind: "splice", jumps: [300, 80, 2], film: [715, 515, 435, 433] },
      { kind: "splice", jumps: [300, 60, 4], film: [820, 520, 460, 464] },
    ] },
  ],
}));
