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
    { kind: "gauge", gold: 4, all: 5, ask: "Mia hopes for a gold one. 4 of 5 capsules are gold. What is her chance?" },
    { kind: "gauge", gold: 10, all: 10, ask: "Birthday machine! All 10 capsules are gold. What is the chance of gold?" },
    { kind: "load", chance: 0.3, all: 20, trap: 3, ask: "The sign promises gold with a chance of 0.3. Load the dome of 20 and make it true." },
    { kind: "load", chance: 0, all: 8, start: 4, trap: 1, ask: "No gold today: the chance must be 0. Fix this dome of 8." },
    { alt: [
      { kind: "load", chance: 1, all: 8, trap: 1, ask: "Gold party! The chance of gold must be 1. Load this dome of 8." },
      { kind: "gauge", gold: 16, all: 20, ask: "Leo wants to know his chance. 16 of 20 capsules are gold." },
      { kind: "load", chance: 0.75, all: 12, trap: 7, ask: "The new sign says 0.75. Load this dome of 12 and make it true." }
    ] }
  ],
}));
