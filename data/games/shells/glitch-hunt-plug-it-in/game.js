// Glitch Hunt: Plug It In. Skill 6.EE.B.5-2. Substitute a value on both sides, work it out, then compare.
// The known slip: putting the number into one side only, or stopping before the last step.
Sidekick.game(Sidekick.shell({
  shell: "glitchhunt",
  title: "Glitch Hunt: Plug It In",
  emoji: "🔌",
  glow: "pink",
  premise: "Someone says this number is a solution. Plug it into every x and find out.",
  outro: "Put the number in for every x, finish both sides, then compare.",
  hint: "Fill every x first. Then multiply before you add or take away.",
  tag: "stops_early",
  rounds: [
    { plug: "4 x − 2 = 10", x: 3, slip: "early" },
    { plug: "2 x + 1 > 12", x: 6, slip: "early", hint: "2 times 6 is 12. You still have to add 1." },
    { plug: "5 x − 4 = 2 x + 8", x: 4, slip: "left", hint: "There is an x on the right side too." },
    { plug: "3 x = 15", x: 4, slip: "early", hint: "Work out 3 times 4. Is it 15?", why: "Fuse 3 · 4 first. You cannot compare until it is one number." },
    { alt: [
      { plug: "6 x − 5 = 3 x + 4", x: 3, slip: "left" },
      { plug: "20 − 2 x ≤ 9", x: 5, slip: "early" },
      { plug: "4 x + 1 = 7 x − 6", x: 2, slip: "left" }
    ] }
  ],
}));
