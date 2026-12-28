// Time Warp: Roll It Backward. Skill 7.NS.A.2-1. A leftward flight played in reverse goes right, so a negative times a negative is positive.
// The known slip: thinking a negative times a negative is negative.
Sidekick.game(Sidekick.shell({
  shell: "timewarp",
  title: "Time Warp: Roll It Backward",
  emoji: "🎞️",
  premise: "The drone flies left or right. The film runs forward or in reverse. Put the landing pad where it ends up.",
  outro: "One minus sign flips the answer. Two minus signs flip it back.",
  hints: ["First ask which way the drone flies. Then ask if the film runs in reverse.", "Reverse turns left into right. Now count the meters."],
  tag: "negative_times_negative_is_negative",
  hour: "noon",
  rounds: [
    { kind: "times", v: -4, t: 3, trap: 12 },
    { kind: "times", v: 5, t: -4, trap: 20 },
    { kind: "times", v: -4, t: -6, trap: -24 },
    { kind: "times", v: -2.5, t: -4, step: 0.5, trap: -10 },
    { alt: [{ kind: "times", v: -7, t: -3, trap: -21 }, { kind: "times", v: -6, t: -4, trap: -24 }, { kind: "times", v: -3, t: -9, trap: -27 }] }
  ],
}));
