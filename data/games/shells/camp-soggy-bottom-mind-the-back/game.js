// Camp Soggy Bottom: Mind the Back. Skill 6.G.A.4-1. A net needs a panel for every side of the solid, also for the ones a picture does not show.
// The slip: the back is forgotten, so a triangular prism gets one end and a box gets five sides.
Sidekick.game(Sidekick.shell({
  shell: "soggybottom",
  title: "Camp Soggy Bottom: Mind the Back",
  emoji: "⛺",
  premise: "Pull cloth out of a flat floor until it can fold up into a tent. Leave no door for the cow.",
  outro: "A net has one panel for every side, also for the sides you can not see.",
  hint: "Walk around the tent in your head: front, right, back, left. Then look up.",
  tag: "net_without_the_hidden_side",
  rounds: [
    { kind: "pop", tent: "ridge", size: [4, 5, 3] },
    { kind: "pop", tent: "pyramid", size: [4, 4, 3] },
    { kind: "pop", tent: "box", size: [4, 3, 2.5] },
    { kind: "pop", tent: "house", size: [4, 4, 2, 1.5] },
    { alt: [
      { kind: "pop", tent: "house", size: [3, 5, 2, 2] },
      { kind: "pop", tent: "box", size: [4, 3, 2], open: "top" },
      { kind: "pop", tent: "house", size: [4, 3, 2.5, 2] }
    ] }
  ],
  spares: [
    { kind: "pop", tent: "box", size: [3, 4, 2.5], open: "top" },
    { kind: "pop", tent: "house", size: [5, 3, 2, 2] },
    { kind: "pop", tent: "ridge", size: [5, 3, 3] },
    { kind: "pop", tent: "ridge", size: [3, 4, 4] },
    { kind: "pop", tent: "pyramid", size: [5, 3, 3.5] },
    { kind: "pop", tent: "pyramid", size: [3, 5, 4] },
    { kind: "pop", tent: "box", size: [3, 3, 3] },
    { kind: "pop", tent: "box", size: [2.5, 4, 3] },
    { kind: "pop", tent: "house", size: [3.5, 4, 2.5, 1.5] }
  ]
}));
