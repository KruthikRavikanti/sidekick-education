// Seesaw Park: Which Is Heavier? Skill K.MD.A.2-2. The seesaw tells which thing is heavier. Size does not.
// The known slip: the bigger thing must be the heavier one.
Sidekick.game(Sidekick.shell({
  shell: "seesawpark",
  title: "Seesaw Park: Which Is Heavier?",
  emoji: "🐘",
  premise: "The elephant pulls heavy things. The balloons lift light things. Weigh each parcel on the seesaw first!",
  kind: "weigh",
  mood: "gold",
  outro: "The heavier side goes down. Big is not always heavy.",
  hint: "Put one thing on each end. The heavier end goes down.",
  tag: "bigger_means_heavier",
  rounds: [
    { items: ["ball", "iron"] },
    { items: ["brick", "pillow"] },
    { items: ["redbox", "greenbox"] },
    { items: ["berry", "pumpkin"], why: "Check the seesaw! The pumpkin side goes down." },
    { alt: [
      { items: ["kite", "bluebox", "redbox"] },
      { items: ["teddy", "rock", "ball"] },
      { items: ["pillow", "greenbox", "bluebox"] }
    ] }
  ],
}));
