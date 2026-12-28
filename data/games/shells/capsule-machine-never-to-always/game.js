// Capsule Machine: Never to Always. Skill 7.SP.C.5-1. A chance is a number from 0 (never) to 1 (always).
// The known slip: a chance greater than 1.
Sidekick.game(Sidekick.shell({
  shell: "capsules",
  title: "Capsule Machine: Never to Always",
  emoji: "🔮",
  premise: "You are the mechanic of a machine with a face. Set the chance of gold on a tube from 0 to 1.",
  outro: "0 is never and 1 is always. No chance can go past always.",
  hint: "How many gold capsules out of all of them? None is 0, all of them is 1.",
  tag: "chance_over_one",
  rounds: [
    { kind: "gauge", gold: 4, all: 5 },
    { kind: "gauge", gold: 10, all: 10 },
    { kind: "load", chance: 0.3, all: 20, trap: 3 },
    { kind: "load", chance: 0, all: 8, start: 4, trap: 1 },
    { alt: [
      { kind: "load", chance: 1, all: 8, trap: 1 },
      { kind: "gauge", gold: 16, all: 20 },
      { kind: "load", chance: 0.75, all: 12, trap: 7 }
    ] }
  ],
}));
