// Firefly Night: Wake Just Enough. Skill K.CC.B.5-3. Count out a number of things from a larger group.
// The known slip: taking things past the target number.
Sidekick.game(Sidekick.shell({
  shell: "firefly",
  title: "Firefly Night: Wake Just Enough",
  emoji: "🦔",
  sky: "garden",
  premise: "Hedgehog wants a night light. Wake up just enough fireflies, then stop!",
  outro: "Count one for each firefly, and stop when you say the number.",
  hint: "Say one number for each firefly. Stop at the last one.",
  tag: "keeps_counting_past_target",
  rounds: [
    { kind: "give", have: 10, n: 5, trap: 8, who: "🦔" },
    { kind: "give", have: 15, n: 8, trap: 11, who: "🐸", ask: "Frog wants 8 fireflies. Wake up 8, then stop!" },
    { kind: "give", have: 15, n: 12, trap: 15, who: "🐰", ask: "Rabbit wants 12 fireflies. Wake up 12, then stop!" },
    { kind: "give", have: 20, n: 9, trap: 13, who: "🐭", ask: "Mouse wants 9 fireflies. Wake up 9, then stop!" },
    { alt: [
      { kind: "give", have: 20, n: 14, trap: 18, who: "🦊", ask: "Fox wants 14 fireflies. Wake up 14, then stop!" },
      { kind: "give", have: 20, n: 11, trap: 15, who: "🐻", ask: "Bear wants 11 fireflies. Wake up 11, then stop!" },
      { kind: "give", have: 20, n: 13, trap: 17, who: "🐼", ask: "Panda wants 13 fireflies. Wake up 13, then stop!" }
    ] }
  ],
}));
