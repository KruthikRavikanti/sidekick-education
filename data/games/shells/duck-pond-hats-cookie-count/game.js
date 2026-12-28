// Duck Pond Hats: Cookie Count. Skill K.CC.B.4-2. The last number you say tells how many.
// The known slip: starting again from 1 when asked how many.
Sidekick.game(Sidekick.shell({
  shell: "duckhats",
  title: "Duck Pond Hats: Cookie Count",
  emoji: "🍪",
  premise: "Frog bakes one cookie for each duck. Count the ducks with hats, then show him how many!",
  outro: "The last number you say tells how many.",
  hint: "Look at the last hat you gave. Its number tells how many ducks.",
  tag: "recounts_from_one",
  pond: "bakery",
  rounds: [
    { bake: 4, shape: "row", trap: 1 },
    { bake: 7, shape: "rows", trap: 1 },
    { bake: 6, shape: "ring", trap: 1 },
    { bake: 9, shape: "crowd", trap: 1 },
    { alt: [
      { bake: 8, shape: "ring", trap: 1 },
      { bake: 10, shape: "crowd", trap: 1 },
      { bake: 7, shape: "crowd", trap: 1 }
    ] }
  ],
}));
