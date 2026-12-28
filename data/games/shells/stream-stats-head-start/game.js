// Stream Stats: Head Start. Skill 8.F.A.2-2. The initial value is where a function begins.
// The known slip: giving the rate (the number beside x) as the starting value.
Sidekick.game(Sidekick.shell({
  shell: "streamstats",
  title: "Stream Stats: Head Start",
  emoji: "📼",
  premise: "Every channel says it began with nothing. Rewind the tape to hour 0 and check.",
  outro: "The initial value is y when x is 0. The rate is a different number.",
  hint: "Hour 0 means x is 0. What is y then?",
  tag: "rate_as_initial_value",
  show: "rewind",
  rounds: [
    { chans: [{ e: "🍞", n: "Toast Lab", m: 3, b: 1, as: "rule" }, { e: "🌵", n: "Cactus Cam", m: 4, b: 2, as: "table", at: [0, 1, 2] }], trap: [3, 4], hint: "In the rule, x = 0 makes 3x disappear." },
    { chans: [{ e: "🧦", n: "Sock Talk", m: 2, b: 9, as: "rule" }, { e: "🥔", n: "Spud Live", m: 3, b: 7, as: "words" }], trap: [2, 3] },
    { chans: [{ e: "🍳", n: "Loud Eggs", m: 5, b: 0, as: "rule" }, { e: "🍉", n: "Melon Hour", m: 2, b: 4, as: "table", at: [1, 2, 3] }], trap: [5, 2], hint: "This table begins at hour 1. Take one more step back." },
    { chans: [{ e: "🐌", n: "Snail TV", m: 1, b: 8, as: "graph", at: [0, 3] }, { e: "🦆", n: "Duck Desk", m: 4, b: 8, as: "rule", flip: true }], trap: [1, 4] },
    { alt: [
      { chans: [{ e: "🪩", n: "Mop Disco", m: 4, b: 3, as: "table", at: [1, 2, 3] }, { e: "🧽", n: "Sponge FM", m: 2, b: 5, as: "rule", flip: true }], trap: [4, 2] },
      { chans: [{ e: "🐙", n: "Octo Chat", m: -2, b: 11, as: "words" }, { e: "🥁", n: "Drum Nap", m: 3, b: 4, as: "table", at: [1, 2, 3] }], trap: [2, 3] },
      { chans: [{ e: "🌵", n: "Cactus Cam", m: 7, b: 0, as: "rule" }, { e: "🧦", n: "Sock Talk", m: 5, b: 1, as: "table", at: [2, 3, 4] }], trap: [7, 5] }] }
  ],
}));
