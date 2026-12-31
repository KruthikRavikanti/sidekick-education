// Camp Soggy Bottom: Dry All Around. Skill 6.G.A.4-2. Surface area is every side added up, also the back, the left and the floor. 3 by 2 by 2: 6 + 4 + 6 = 16 in the photo, 32 in all.
// The slip: only the three sides in the picture are added.
Sidekick.game(Sidekick.shell({
  shell: "soggybottom",
  title: "Camp Soggy Bottom: Dry All Around",
  emoji: "🌧️",
  premise: "The storm comes from every side. Roll out just enough cloth to keep the whole tent dry.",
  outro: "Surface area is every side: the ones you see, their twins in the back, and the floor.",
  hint: "Spin the tent. How many sides are there, and how big is each?",
  tag: "only_the_sides_in_the_picture",
  rounds: [
    { kind: "cloth", tent: "box", size: [3, 2, 2] },
    { kind: "cloth", tent: "box", size: [5, 3, 2] },
    { kind: "cloth", tent: "ridge", size: [8, 2, 3] },
    { kind: "cloth", tent: "box", size: [6, 5, 4] },
    { alt: [
      { kind: "cloth", tent: "box", size: [5, 3, 3] },
      { kind: "cloth", tent: "box", size: [4, 4, 3], open: "floor" },
      { kind: "cloth", tent: "box", size: [7, 2, 2] }
    ] }
  ],
  spares: [
    { kind: "cloth", tent: "box", size: [5, 3, 2], open: "floor" },
    { kind: "cloth", tent: "box", size: [4, 4, 4] },
    { kind: "cloth", tent: "box", size: [5, 2, 2] },
    { kind: "cloth", tent: "box", size: [3, 3, 2] },
    { kind: "cloth", tent: "box", size: [5, 4, 1] },
    { kind: "cloth", tent: "ridge", size: [6, 2, 4] },
    { kind: "cloth", tent: "ridge", size: [6, 4, 4] }
  ]
}));
