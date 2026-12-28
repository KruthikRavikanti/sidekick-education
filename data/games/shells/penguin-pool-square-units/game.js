// Penguin Pool: Square Units. Skill 3.MD.C.5-1. A unit square has one square unit of area.
// The known slip: area is how long it is.
Sidekick.game(Sidekick.shell({
  shell: "penguinpool",
  title: "Penguin Pool: Square Units",
  emoji: "🧊",
  premise: "Dig pools out of the ice! Each square of ice is one square unit. How much floor is inside?",
  outro: "Area is the space inside. One square is one square unit.",
  hint: "Count the squares inside, not how long the pool is.",
  tag: "area_is_how_long",
  sky: "mint",
  rounds: [
    { dig: 4, story: "A bath for Pip. Dig an area of 4 square units!" },
    { dig: 6, story: "Two seals moved in. Dig an area of 6 square units!" },
    { dig: 6, like: 6, story: "Dig a short pool with the same area as the long one!" },
    { dig: 7, story: "Room for a whale toy! Dig 7 square units." },
    { alt: [{ dig: 5, story: "Foot bath for five! Dig 5 square units." }, { dig: 4, like: 4, story: "Dig a short pool with the same area as the long one!" }, { dig: 5, like: 5, story: "Dig a short pool with the same area as the long one!" }] },
  ],
}));
