// Hide and Squeak. Skill K.G.A.1-2. Above, below, beside, next to, in front of, in back of.
// The known slip: mixing up in front and in back, or above and below.
Sidekick.game(Sidekick.shell({
  shell: "mousehide",
  title: "Hide and Squeak: Where Is the Mouse?",
  emoji: "🐭",
  premise: "The cat is asleep. Put every mouse in the place on its card before she opens one eye!",
  outro: "Above, below, beside, in front, in back: now you know them all.",
  hint: "In front: you see the whole mouse. In back: only its ears.",
  tag: "mixes_up_front_and_back",
  rounds: [
    { thing: "chair", clues: ["below"] },
    { thing: "tub", clues: ["above", "beside"] },
    { thing: "piano", clues: ["front", "back"] },
    { thing: "dresser", clues: ["back", "next", "below"] },
    { alt: [
      { thing: "tub", clues: ["front", "above", "next"] },
      { thing: "piano", clues: ["back", "below", "beside"] },
      { thing: "chair", clues: ["front", "back", "above"] }
    ] }
  ],
}));
