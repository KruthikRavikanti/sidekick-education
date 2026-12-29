// Aquarium: Count the Water. Skill 5.MD.C.3-2.
// Volume: every cube in the tank needs water, also the ones that hide inside.
// Counting only the cubes you can see (a 2 by 2 by 2 tank, "7") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "tank",
  title: "Aquarium: Count the Water",
  emoji: "🐢",
  premise: "The tank is ready! Everybody gets a cube of water. How many can move in?",
  outro: "Some cubes hide inside. Count a layer, then every layer.",
  hint: "Pull the layers apart. Count one layer. Then count how many layers.",
  tag: "counts_what_shows",
  rounds: [
    { count: [2, 2, 2], trap: 7 },
    { count: [3, 2, 2], trap: 10 },
    { count: [3, 3, 2], trap: 14 },
    { count: [4, 2, 3], trap: 18 },
    { alt: [{ count: [3, 3, 3], trap: 19 }, { count: [4, 3, 2], trap: 18 }, { count: [5, 2, 2], trap: 16 }, { count: [4, 2, 2], trap: 13 }, { count: [5, 2, 3], trap: 22 }] },
  ],
}));
