// Capsule Machine: Curtain Call. Skill 7.SP.C.6-1. Many turns show the chance. Ten turns can fool you.
// The known slip: trusting a short run.
Sidekick.game(Sidekick.shell({
  shell: "capsules",
  title: "Capsule Machine: Curtain Call",
  emoji: "🔎",
  premise: "One of three machines hides under a curtain. Crank it, watch what falls out, and catch it.",
  outro: "Ten turns can fool anybody. After many turns, the share gives the machine away.",
  hint: "Crank at least 50 turns. Then find the short bar that looks like the long bar.",
  tag: "trusts_short_run",
  rounds: [
    { kind: "curtain", sus: [[6, 4], [3, 7], [9, 1]], real: 1, early: 0 },
    { kind: "curtain", sus: [[2, 8], [8, 2], [5, 5]], real: 0, early: 2, ask: "The curtain swears it is just a curtain. Which machine is it?" },
    { kind: "curtain", sus: [[2, 5, 3], [5, 3, 2], [3, 1, 6]], real: 2, early: 0, ask: "Now with three colors. Who is behind the curtain?" },
    { kind: "curtain", sus: [[7, 3], [1, 9], [4, 6]], real: 0, early: 2, ask: "Somebody is holding their breath back there. Which one?" },
    { alt: [
      { kind: "curtain", sus: [[5, 5], [8, 2], [2, 8]], real: 1, early: 0 },
      { kind: "curtain", sus: [[6, 2, 2], [3, 5, 2], [1, 3, 6]], real: 0, early: 1 },
      { kind: "curtain", sus: [[1, 9], [7, 3], [4, 6]], real: 2, early: 1 }
    ] }
  ],
}));
