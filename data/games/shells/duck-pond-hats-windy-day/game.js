// Duck Pond Hats: Windy Day. Skill K.CC.B.4-3. Moving things around does not change how many.
// The known slip: spread out looks like more, squeezed looks like fewer.
Sidekick.game(Sidekick.shell({
  shell: "duckhats",
  title: "Duck Pond Hats: Windy Day",
  emoji: "🌬️",
  premise: "Whoosh! Blow the ducks around the pond. Their hats fly off. How many new hats do they need?",
  outro: "Move them, spread them, squeeze them: the number stays the same.",
  hint: "Did a new duck come? Did a duck leave? No? Then it is the same number.",
  tag: "spread_out_means_more",
  pond: "windy",
  rounds: [
    { wind: 4, from: "clump", to: "wide", trap: 6 },
    { wind: 6, from: "clump", to: "wide", trap: 8 },
    { wind: 5, from: "row", to: "ring", trap: 6 },
    { wind: 7, from: "wide", to: "clump", trap: 5 },
    { alt: [
      { wind: 8, from: "clump", to: "wide", trap: 10 },
      { wind: 9, from: "wide", to: "clump", trap: 7 },
      { wind: 7, from: "clump", to: "wide", trap: 9 }
    ] }
  ],
}));
