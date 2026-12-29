// Coaster Graph: Sketch the Story. Skill 8.F.B.5-2. Sketch a graph from a story.
// The known slip: drawing the path or the place, not the relationship.
Sidekick.game(Sidekick.shell({
  shell: "coastergraph",
  title: "Coaster Graph: Sketch the Story",
  emoji: "🎡",
  premise: "Your finger is the remote control. Draw a line, and Doug the gnome does what it says.",
  outro: "First ask what the graph measures. Then draw how that number changes over time.",
  hint: "Take the story one part at a time. Is the number growing, shrinking or staying the same?",
  tag: "draws_the_path",
  rounds: [
    { sketch: "walk", start: 0, ans: [0, 1, 2, 3, 4, 4, 2, 0], trap: [4, 3, 2, 1, 0, 0, 2, 4], bands: [[0, 4, "walks down"], [4, 5, "waits"], [5, 7, "hurries back"]], parts: [{ go: 1, to: 4 }, { go: 0 }, { go: -1, to: 0, faster: 0 }],
      ask: "Doug walks to the churros. He waits. He hurries back, faster.", win: "Up, flat, then a steeper line down to 0. Steep means fast." },
    { sketch: "tank", start: 4, ans: [4, 2, 0, 0, 1, 2, 3, 4], trap: [4, 0, 0, 0, 0, 0, 0, 4], bands: [[0, 2, "drains"], [2, 3, "empty"], [3, 7, "fills slowly"]], parts: [{ go: -1, to: 0 }, { go: 0 }, { go: 1, to: 4, slower: 0 }],
      ask: "The tank is full. It drains fast. It sits empty. It fills slowly.", win: "A steep drop, a flat part at empty, then a gentle climb." },
    { sketch: "hill", start: 1, lead: true, ans: [1, 1, 1, 1, 2, 3, 4, 0], trap: [0, 1, 2, 3, 4, 2, 0, 0], bands: [[0, 3, "crawls up"], [3, 6, "drops"], [6, 7, "brakes"]], parts: [{ go: 0, max: 2 }, { go: 1 }, { go: -1, to: 0 }],
      ask: "Draw the SPEED: a slow steady crawl, a wild drop, then a full stop.", win: "Slow and flat on the climb, up on the drop, then down to 0." },
    { sketch: "tower", start: 0, ans: [0, 1, 2, 2, 3, 4, 2, 0], trap: [0, 4, 4, 4, 4, 4, 4, 0], bands: [[0, 2, "rises"], [2, 3, "photo"], [3, 5, "rises"], [5, 7, "drops"]], parts: [{ go: 1 }, { go: 0 }, { go: 1, to: 4 }, { go: -1, to: 0, faster: 0 }],
      ask: "Up, a photo stop halfway, up to the top, then a fast drop.", win: "Four parts: up, flat, up, and a steep line down." },
    { alt: [
      { sketch: "walk", start: 0, ans: [0, 2, 4, 4, 3, 2, 1, 0], trap: [4, 2, 0, 0, 1, 2, 3, 4], bands: [[0, 2, "runs"], [2, 3, "waits"], [3, 7, "strolls back"]], parts: [{ go: 1, to: 4 }, { go: 0 }, { go: -1, to: 0, slower: 0 }], ask: "Doug runs to the churros. He waits. He strolls back slowly." },
      { sketch: "tank", start: 0, ans: [0, 1, 2, 3, 4, 2, 0, 0], trap: [0, 4, 4, 4, 4, 4, 4, 0], bands: [[0, 4, "fills"], [4, 6, "drains"]], parts: [{ go: 1, to: 4 }, { go: -1, to: 0, faster: 0 }], ask: "The tank is empty. It fills steadily. Then it drains fast." },
      { sketch: "flat", start: 0, ans: [0, 2, 4, 4, 3, 2, 1, 0], trap: [1, 1, 1, 1, 1, 1, 1, 1], bands: [[0, 2, "launch"], [2, 3, "cruise"], [3, 7, "slow brakes"]], parts: [{ go: 1, to: 4 }, { go: 0 }, { go: -1, to: 0, slower: 0 }], ask: "Draw the SPEED: a fast launch, a cruise, then slow brakes to a stop." }
    ] }
  ],
}));
