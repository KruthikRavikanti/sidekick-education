// Ride Gate: Endless Riders. Skill 6.EE.B.8-2. x > 5 has infinitely many solutions, also between 5 and 6.
// The known slip: the only solution is 6. One rider sits in an empty car.
Sidekick.game(Sidekick.shell({
  shell: "ridegate",
  title: "Ride Gate: Endless Riders",
  emoji: "🔎",
  time: "dusk",
  premise: "The rule lets in more riders than anyone can count. Find some, even in the tiny spaces.",
  outro: "Between any two numbers there is always another one. The list of solutions never ends.",
  hint: "One number that passes is not the only one. Move a little and try again.",
  tag: "only_one_solution",
  rounds: [
    { many: "x > 5", seats: 3, hint: "6 passes. What about 7? And 5 itself?" },
    { many: "x < 3", seats: 4, hint: "Go left. Zero and the negative numbers count too." },
    { many: "x > 5", seats: 4, till: 6, hint: "Zoom in at 5. What hides between 5 and 6?" },
    { many: "x ≤ 2", seats: 4, till: 1, hint: "Zoom in at 2, then go left. Does 2 itself pass?" },
    { alt: [
      { many: "x > 7", seats: 4, till: 7.1 },
      { many: "x < 4", seats: 4, till: 3.9 },
      { many: "x > −1", seats: 4, till: 0 }
    ] }
  ],
}));
