// Ground, Swallow Me: The Secret Pipe. Skill 7.NS.A.1-4. Distance is the absolute value of the difference.
// The mistake: both numbers are added, also when they lie on the same side of 0, so -7 and -2 are 9 apart.
Sidekick.game(Sidekick.shell({
  shell: "swallowme",
  title: "Ground, Swallow Me: The Secret Pipe",
  emoji: "📣",
  premise: "Two people are hiding, each in a hole of their own. They want to tell a secret. They need a pipe that is just long enough.",
  outro: "Same side of 0: take the smaller number from the bigger one. Two sides of 0: add them.",
  hint: "Find 0 first. Does the way from one to the other pass it?",
  tag: "adds_on_the_same_side",
  rounds: [
    { whisper: [-7, -2] },
    { whisper: [2.5, 6], hint: "They are both up on lamp posts. Does the pipe have to touch the street?" },
    { whisper: [-4, 3.5], tag: "signed_distance_slip", hint: "One is under the street, one is above it. The pipe passes 0." },
    { whisper: [-6, -18] },
    { alt: [{ whisper: [-28, -9] }, { whisper: [-5, 2.5], tag: "signed_distance_slip", hint: "One is under the street, one is above it. The pipe passes 0." }, { whisper: [-15, -4] }] }
  ],
  spares: [
    { whisper: [-7.5, -0.5] },
    { whisper: [-4, -6] },
    { whisper: [8, 2.5] },
    { whisper: [2, 6] },
    { whisper: [6.5, -2], tag: "signed_distance_slip", hint: "One is under the street, one is above it. The pipe passes 0." },
    { whisper: [-5.5, 2.5], tag: "signed_distance_slip", hint: "One is under the street, one is above it. The pipe passes 0." }
  ],
}));
