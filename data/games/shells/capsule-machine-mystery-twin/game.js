// Capsule Machine: Mystery Twin. Skill 7.SP.C.7-2. When you cannot see inside, build the chances from the results.
// The known slip: ignoring the results and giving every color the same chance.
Sidekick.game(Sidekick.shell({
  shell: "capsules",
  title: "Capsule Machine: Mystery Twin",
  emoji: "👾",
  premise: "Somebody painted the dome black. You only know what came out. Build a twin that behaves the same.",
  outro: "No need to look inside. The results of many turns tell you the chances.",
  hint: "What share of all the turns was gold? Give gold the same share of your twin.",
  tag: "ignores_results",
  rounds: [
    { kind: "clone", saw: [60, 40], cap: 10, ask: "The old machine retires. 100 turns gave these. Load a twin with 10 capsules." },
    { kind: "clone", saw: [25, 50, 25], cap: 12 },
    { kind: "clone", saw: [15, 85], cap: 20 },
    { kind: "clone", saw: [20, 40, 60], cap: 12 },
    { alt: [
      { kind: "clone", saw: [140, 60], cap: 10 },
      { kind: "clone", saw: [90, 30, 60], cap: 12 },
      { kind: "clone", saw: [20, 80, 50], cap: 15 }
    ] }
  ],
}));
