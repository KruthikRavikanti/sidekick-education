// Monster Band: Find the Loop. Skill GA-K-PAR.6.1-1. Find the piece that repeats (AB, ABB, ABC, AAB).
// The known slip: naming only the first thing ("red"), without seeing the piece that repeats.
Sidekick.game(Sidekick.shell({
  shell: "monsterband",
  title: "Monster Band: Find the Loop",
  emoji: "🥁",
  sky: "evening",
  premise: "The monsters play the same piece again and again. Rope that piece and hear if it fits!",
  outro: "Every beat has a small piece that repeats.",
  hint: "Say it aloud. When does it start all over again?",
  tag: "cannot_name_the_unit",
  rounds: [
    { loop: "btbtbt", trap: 1 },
    { loop: "bttbttb", trap: 2 },
    { loop: "btcbtcb", next: true, trap: [2, "b"], hint: "The row ends in the middle of a loop. Go on from there." },
    { loop: "ccbccbc", trap: 2 },
    { alt: [{ loop: "hththt", next: true, trap: [1, "t"] }, { loop: "bccbccb", next: true, trap: [2, "b"] }, { loop: "htbhtbh", next: true, trap: [2, "h"] }] },
  ],
}));
