// Camp Sticks: Close the Chain. Skill K.G.B.5-1. Build a shape from sticks and marshmallows. It must close.
// The known slip: stopping early, so the shape stays open.
Sidekick.game(Sidekick.shell({
  shell: "campsticks",
  title: "Camp Sticks: Close the Chain",
  emoji: "🍡",
  premise: "Join sticks with marshmallows. Curl the chain until its two ends meet. Then it toasts!",
  kind: "chain",
  outro: "A shape has to close. No open ends!",
  hint: "First count the sticks. Then pull the loose end to the start.",
  tag: "leaves_shape_open",
  rounds: [
    { build: "triangle" },
    { build: "square" },
    { build: "hexagon", start: 2 },
    { build: "rectangle", hint: "Go long, short, long, short. Then curl it shut." },
    { alt: [
      { build: "triangle", start: 5 },
      { build: "square", start: 6 },
      { build: "hexagon", start: 3 }
    ] }
  ],
}));
