// Beetle Museum: Tiny Beetles. Skill 4.MD.B.4-1.
// The known slip: spaces fractions evenly.
Sidekick.game(Sidekick.shell({
  shell: "beetlemuseum",
  title: "Beetle Museum: Tiny Beetles",
  emoji: "🐞",
  velvet: "blue",
  premise: "These beetles are measured in eighths of an inch! Hang the tags where they really belong.",
  outro: "1/2 is 4 eighths, so it hangs on mark 4. Tags are not always side by side.",
  hint: "Count in eighths. 1/4 is 2 eighths. 1/2 is 4 eighths.",
  tag: "spaces_fractions_evenly",
  rounds: [
    { plot: 8, tags: ["1/2", "1/8", "3/4", "1/4"], trap: [3, 1, 4, 2] },
    { plot: 8, show: ["1/2", "1"], pins: ["1/4", "1/2", "1/2", "3/4", "1/2", "1/8"], trap: [3, 4, 4, 5, 4, 2], why: "1/4 is 2 eighths from 0. 3/4 is 6 eighths." },
    { plot: 8, tags: ["5/8", "1/4", "7/8", "3/8"], pins: ["3/8", "7/8"], trap: [3, 1, 4, 2, 2, 4], why: "Count eighths from 0. 5/8 is 5 parts, not the third one." },
    { plot: 8, tags: ["1/4", "1/2", "1/8"], pins: ["1/8", "1/4", "5/8", "1/4"], crown: "most", trap: [2, 3, 1, 1, 2, 5, 2, 2], why: "1/2 is 4 eighths. Hang it on mark 4." },
    { alt: [
      { plot: 8, tags: ["3/4", "1/8", "1/2"], pins: ["1/2", "1/8", "3/4", "1/2"], crown: "most", trap: [3, 1, 2, 2, 1, 3, 2, 2] },
      { plot: 8, tags: ["3/8", "1/4", "3/4"], pins: ["1/4", "3/4", "1/4", "3/8"], crown: "longest", trap: [2, 1, 3, 1, 3, 1, 2, 3] },
      { plot: 8, tags: ["1/2", "7/8", "1/4"], pins: ["7/8", "1/4", "1/2", "7/8"], crown: "shortest", trap: [2, 3, 1, 3, 1, 2, 3, 1] },
    ] },
  ],
}));
