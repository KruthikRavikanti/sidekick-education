// Glitch Hunt: Lock the Signal. Skill 6.EE.B.5-1. A solution is a number that makes the sentence true.
// The known slip: the solution is the number on the right. Tune to 12 and the picture is still scrambled.
Sidekick.game(Sidekick.shell({
  shell: "glitchhunt",
  title: "Glitch Hunt: Lock the Signal",
  emoji: "📡",
  glow: "amber",
  premise: "Something is hiding in the static. Tune x until both sides are the same and see what it is.",
  outro: "A solution is the number that makes the sentence true. Put it in and check.",
  hint: "Put your number where x is. Do both sides come out the same?",
  tag: "picks_the_right_side",
  rounds: [
    { solve: "x + 7 = 12", slip: 12, hi: 15, art: 0, hint: "The left side has to reach 12. What do you add to 7?" },
    { solve: "3x = 15", slip: 15, hi: 20, art: 1, hint: "3x means 3 times x. Three of what number make 15?" },
    { light: "x + 2 > 6", slip: [6], art: 2, hint: "Try x = 4. Is 6 more than 6? Try x = 5." },
    { solve: "20 − x = 14", slip: 14, hi: 20, art: 3, hint: "Start at 20. How much do you take away to land on 14?" },
    { alt: [
      { solve: "4x = 24", slip: 20, hi: 25, art: 4 },
      { light: "x + 4 < 9", slip: [9], art: 6 },
      { solve: "x − 5 = 4", slip: 4, hi: 15, art: 5 }
    ] }
  ],
}));
