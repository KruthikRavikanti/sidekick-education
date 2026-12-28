// Projection Map: Cover the Mural. Skill 8.G.A.4-1. If slides, turns, flips and a zoom can make one shape cover the other, the shapes are similar. With no zoom they are congruent.
// The known slip: thinking similar shapes have to be the same size.
Sidekick.game(Sidekick.shell({
  shell: "projection",
  title: "Projection Map: Cover the Mural",
  emoji: "🎨",
  premise: "Move the light onto the painted shape. Slide it, turn it, flip it, zoom it. Then say what kind of match it is.",
  outro: "Similar means same shape. Congruent means same shape and same size.",
  hints: ["Put the light on the paint. Then turn or flip it to face the same way.", "Did it need a zoom? Then the sizes are different."],
  tag: "similar_means_same_size",
  rounds: [
    { kind: "cover", a: "tri", zoom: 2, turn: 1, at: [10, 5], from: [3, 3], answer: "similar", trap: "neither", ask: "A painter copied our light. Is her shape similar, congruent, or neither?" },
    { kind: "cover", a: "ell", zoom: 1, turn: 1, flip: 0, at: [11, 5], from: [3, 5], range: [0, 15, 0, 10], answer: "congruent", trap: "similar", ask: "Another copy turned up in the alley. Similar, congruent, or neither?" },
    { kind: "cover", a: "square", zoom: 3, at: [10, 5], from: [3, 4], answer: "similar", trap: "neither", ask: "Two squares, two sizes. Are they similar, congruent, or neither?" },
    { kind: "cover", a: "rect", to: [5, 4], at: [10, 5], from: [3, 5], answer: "neither", trap: "similar", ask: "3 by 2 became 5 by 4. Similar, congruent, or neither?" },
    { alt: [{ kind: "cover", a: "long", zoom: 2, turn: 1, at: [10, 5], from: [3, 5], answer: "similar", trap: "neither", ask: "One last copy, on the roof. Similar, congruent, or neither?" }, { kind: "cover", a: "ell", zoom: 2.5, turn: 0, flip: 1, at: [10, 5], from: [3, 5], answer: "similar", trap: "neither", ask: "One last copy, on the bridge. Similar, congruent, or neither?" }, { kind: "cover", a: "kite", zoom: 1.5, turn: 2, at: [11, 5], from: [3, 5], answer: "similar", trap: "neither", ask: "One last copy, on the tower. Similar, congruent, or neither?" }] }
  ],
}));
