// Fireworks Barge: Right on the Beat. Skill 6.NS.B.3-1. Add and subtract multi-digit decimals.
// The known slip: numbers lined up on the right, so 0.8 is treated as 0.08.
Sidekick.game(Sidekick.shell({
  shell: "fireworks",
  title: "Fireworks Barge: Right on the Beat",
  emoji: "🎆",
  premise: "Every rocket needs time to climb. Set the clock to the hundredth so the sky hits the music.",
  outro: "Line up the decimal points, then add or subtract.",
  hints: ["Write every time with two places after the point. 8.5 is 8.50.", "Tenths under tenths, hundredths under hundredths."],
  tag: "misaligned_decimals",
  rounds: [
    { kind: "cue", burst: "8.5", climb: "2.75", trap: "5.3" },
    { kind: "cue", parts: ["3.6", "2.75", "0.8"], trap: "6.43" },
    { kind: "cue", burst: "10", climb: "3.45", trap: "7.45" },
    { kind: "cue", parts: ["2.25", "4.5", "0.07"], trap: "7.45" },
    { alt: [{ kind: "cue", burst: "9.2", climb: "3.65", trap: "5.37" }, { kind: "cue", burst: "11", climb: "4.38", trap: "7.38" }, { kind: "cue", parts: ["4.8", "1.95", "0.6"], trap: "6.81" }] }
  ],
}));
