// Stream Stats: Growth Race. Skill 8.F.A.2-1. Compare how fast two functions change, however they are told.
// The known slip: comparing single y-values, so the channel with the biggest number looks like the fastest.
Sidekick.game(Sidekick.shell({
  shell: "streamstats",
  title: "Stream Stats: Growth Race",
  emoji: "🏁",
  premise: "Rival channels are climbing. Rank them by how fast they grow, then run the race.",
  outro: "The rate is the change in one step. A big start is not fast growth.",
  hint: "Find how much y changes when x goes up by 1.",
  tag: "compares_values_not_rates",
  show: "race",
  rounds: [
    { chans: [{ e: "🍞", n: "Toast Lab", m: 3, b: 8, as: "rule" }, { e: "🌵", n: "Cactus Cam", m: 4, b: 2, as: "table", at: [0, 1, 2] }], trap: [0, 1], hint: "Look at the table. How far does y jump each time?" },
    { chans: [{ e: "🧦", n: "Sock Talk", m: 2, b: 9, as: "words" }, { e: "🥚", n: "Loud Eggs", m: 5, b: 0, as: "rule" }, { e: "🥔", n: "Spud Live", m: 3, b: 4, as: "table", at: [0, 1, 2] }], trap: [0, 2, 1] },
    { chans: [{ e: "🐌", n: "Snail TV", m: 1, b: 7, as: "graph", at: [0, 3] }, { e: "🪩", n: "Mop Disco", m: 4, b: 1, as: "words" }, { e: "🍉", n: "Melon Hour", m: 2, b: 5, as: "table", at: [1, 2, 3] }], trap: [0, 2, 1] },
    { chans: [{ e: "🦆", n: "Duck Desk", m: 3, b: 6, as: "table", at: [0, 2, 4] }, { e: "🌵", n: "Cactus Cam", m: 5, b: 1, as: "graph", at: [0, 2] }, { e: "🧽", n: "Sponge FM", m: 4, b: 3, as: "rule", flip: true }], trap: [0, 2, 1], hint: "This x jumps by 2. Share the change between the 2 steps." },
    { alt: [
      { chans: [{ e: "🍞", n: "Toast Lab", m: 2, b: 9, as: "table", at: [0, 2, 4] }, { e: "🥁", n: "Drum Nap", m: 6, b: 1, as: "rule" }, { e: "🐙", n: "Octo Chat", m: 4, b: 5, as: "graph", at: [0, 2] }], trap: [0, 2, 1] },
      { chans: [{ e: "🧦", n: "Sock Talk", m: 3, b: 8, as: "rule", flip: true }, { e: "🌵", n: "Cactus Cam", m: 5, b: 0, as: "table", at: [1, 3, 5] }, { e: "🐌", n: "Snail TV", m: 1, b: 9, as: "words" }], trap: [2, 0, 1] },
      { chans: [{ e: "🪩", n: "Mop Disco", m: 2, b: 7, as: "graph", at: [0, 3] }, { e: "🥚", n: "Loud Eggs", m: 3, b: 4, as: "table", at: [0, 3, 6] }, { e: "🦆", n: "Duck Desk", m: 5, b: 2, as: "words" }], trap: [0, 1, 2] }] }
  ],
}));
