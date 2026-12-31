// Slobber Party: Shake, Mop! Skill K.CC.B.5-2. Counting up to 10 scattered things and keeping track of the ones that are counted.
// The mistake: misses one, because the counted ones are not moved aside or marked (9 mice, "8"). The one that was missed gets no umbrella.
Sidekick.game(Sidekick.shell({
  shell: "slobberparty",
  title: "Slobber Party: Shake, Mop!",
  emoji: "🐶",
  premise: "Mop is full of mud and wants to shake. Quick, one umbrella for everybody on the lawn!",
  outro: "Move it or mark it when you count it. Then nobody is missed.",
  hint: "Who is not marked yet? Count that one next.",
  tag: "misses_one",
  rounds: [
    { job: "lawn", n: 6, who: "pig", seed: 1 },
    { job: "lawn", n: 9, who: "mouse", seed: 2 },
    { job: "nap", n: 7, who: "bear", seed: 3 },
    { job: "lawn", n: 10, who: "chick", seed: 4 },
    { alt: [
      { job: "nap", n: 8, who: "cat", seed: 5 },
      { job: "nap", n: 9, who: "bunny", seed: 7 },
      { job: "nap", n: 10, who: "pig", seed: 8 }
    ] }
  ],
  spares: [
    { job: "lawn", n: 5, who: "cat", seed: 6 },
    { job: "lawn", n: 7, who: "frog", seed: 9 },
    { job: "lawn", n: 8, who: "bunny", seed: 3 },
    { job: "nap", n: 5, who: "mouse", seed: 6 },
    { job: "nap", n: 6, who: "frog", seed: 1 }
  ]
}));
