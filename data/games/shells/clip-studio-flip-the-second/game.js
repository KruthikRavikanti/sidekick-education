// Clip Studio: Flip the Second. Skill 6.NS.A.1-2. Keep the first fraction, flip the second, multiply.
// The known slip: flipping the first fraction, both, or none.
Sidekick.game(Sidekick.shell({
  shell: "clipstudio",
  title: "Clip Studio: Flip the Second",
  emoji: "🎞",
  premise: "Four numbers, one line. Put each number over or under it, then play your answer on the timeline.",
  outro: "Keep the first fraction. Flip the second. Then multiply across.",
  hint: "White numbers stay where they were. Blue numbers trade places.",
  tag: "flips_the_other_fraction",
  rounds: [
    { div: [2, 3, 3, 4], slip: "none", ask: "{2/3} minute of film, clips of {3/4} minute. Build {2/3} ÷ {3/4}.", win: "2 × 4 over 3 × 3 is {8/9}." },
    { div: [5, 6, 1, 3], slip: "first", ask: "{5/6} of a tape, {1/3} for each scene. Build {5/6} ÷ {1/3}.", win: "15 over 6 is 2{1/2} clips." },
    { div: [4, 1, 2, 3], slip: "none", ask: "4 ÷ {2/3}. A whole number is a number over 1.", win: "12 over 2 is 6 clips." },
    { div: [3, 5, 2, 7], slip: "both", ask: "{3/5} hour of tape, {2/7} hour for each episode. Build {3/5} ÷ {2/7}.", win: "21 over 10 is 2{1/10}." },
    { alt: [{ div: [7, 8, 1, 4], slip: "none", ask: "{7/8} minute of bloopers, {1/4} minute for each joke. Build {7/8} ÷ {1/4}." }, { div: [2, 5, 3, 4], slip: "first", ask: "{2/5} hour is left, a scene takes {3/4} hour. Build {2/5} ÷ {3/4}." }, { div: [5, 9, 2, 3], slip: "none", ask: "{5/9} of the tape is left, a film needs {2/3}. Build {5/9} ÷ {2/3}." }] },
  ],
}));
