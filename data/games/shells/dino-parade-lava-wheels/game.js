// Dino Parade: Lava Wheels. Skill 2.NBT.A.2-1. Count by ones within 1000, over a new hundred.
// The known slip: 199, then "one hundred one hundred", written 1100.
Sidekick.game(Sidekick.shell({
  shell: "dinoparade",
  title: "Dino Parade: Lava Wheels",
  emoji: "🌋",
  premise: "Big dinos hatch by the volcano. Turn the stone wheel, and carry the hot balls to the next wheel!",
  outro: "199, 200, 201. Ten tens always make a new hundred.",
  hint: "A wheel that shows 10 is full. Drag its hot ball to the next wheel.",
  tag: "one_hundred_one_hundred",
  place: "lava",
  rounds: [
    { lava: 198, n: 2, trap: ["199", "1100"] },
    { lava: 398, n: 3, trap: ["399", "3100", "3101"] },
    { lava: 268, n: 3, trap: ["269", "2610", "2611"] },
    { lava: 998, n: 2, trap: ["999", "9100"] },
    { alt: [
      { lava: 598, n: 3, trap: ["599", "5100", "5101"] },
      { lava: 798, n: 3, trap: ["799", "7100", "7101"] },
      { lava: 298, n: 3, trap: ["299", "2100", "2101"] }
    ] }
  ],
}));
