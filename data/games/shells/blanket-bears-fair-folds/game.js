// Blanket Bears: Fair Folds. Skill 3.NF.A.1-1. 1/4 is one of 4 EQUAL parts.
// The slip: any 4 parts will do, however big they are.
Sidekick.game(Sidekick.shell({
  shell: "blanketbears",
  title: "Blanket Bears: Fair Folds",
  emoji: "🐻",
  premise: "Sleepy bears share one long blanket. Fold it fair, or somebody gets cold toes!",
  outro: "One fourth means 4 equal parts. Four parts of different sizes are not fourths.",
  hint: "Count the patches in each part. Are they all the same?",
  tag: "parts_need_not_be_equal",
  rounds: [
    { bears: 3, patches: 12, folds: [2], trap: [2, 7], ask: "Bruno made one fold. Give all 3 bears {1/3}." },
    { bears: 4, patches: 12, folds: [], trap: [2, 5, 10], ask: "4 cold bears! Give each one {1/4} of the blanket." },
    { bears: 6, patches: 12, folds: [2, 4, 7], trap: [2, 4, 7, 9, 11], bed: "round", ask: "A round bed! Give all 6 bears {1/6}." },
    { pieces: [4, 4, 2, 2], pip: 2, ask: "4 pieces, not the same size. What part does Pip have?", hint: "How many pieces like Pip's make the whole blanket?" },
    { alt: [
      { bears: 5, patches: 15, folds: [2, 6, 11], trap: [2, 6, 11, 13], ask: "Bruno folded in the dark. Give all 5 bears {1/5}." },
      { bears: 6, patches: 18, folds: [3, 7, 12], trap: [3, 7, 12, 14, 16], ask: "Bruno folded with his nose. Give all 6 bears {1/6}." },
      { bears: 4, patches: 20, folds: [4, 10], trap: [4, 10, 13], ask: "Bruno folded in his sleep. Give all 4 bears {1/4}." }
    ] }
  ],
  spares: [
    { bears: 2, patches: 10, folds: [], trap: [3], ask: "2 cold bears! Give each one {1/2} of the blanket." },
    { bears: 3, patches: 15, folds: [4], trap: [4, 8], ask: "Bruno made one fold. Give all 3 bears {1/3}." },
    { bears: 4, patches: 12, folds: [2, 6], trap: [2, 6, 10], bed: "round", ask: "A round bed! Give all 4 bears {1/4}." },
    { bears: 3, patches: 12, folds: [3], trap: [3, 6], bed: "round", ask: "A round bed! Give all 3 bears {1/3}." },
    { pieces: [4, 2, 2], pip: 1, ask: "3 pieces, not the same size. What part does Pip have?", hint: "How many pieces like Pip's make the whole blanket?" },
    { pieces: [2, 5, 3], pip: 0, ask: "3 pieces, not the same size. What part does Pip have?", hint: "How many pieces like Pip's make the whole blanket?" }
  ],
}));
