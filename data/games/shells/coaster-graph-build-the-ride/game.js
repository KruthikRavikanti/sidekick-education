// Coaster Graph: Build the Ride. Skill 8.F.B.5-1. Where a graph goes up, goes down or stays flat, and what that means.
// The known slip: reading the graph as a picture of a hill.
Sidekick.game(Sidekick.shell({
  shell: "coastergraph",
  title: "Coaster Graph: Build the Ride",
  emoji: "🎢",
  premise: "Each ride comes with a graph and no track. Build a track that makes the same graph.",
  outro: "Read the label first. A graph shows a number changing, not the shape of the ground.",
  hint: "Read the name on the board. What is getting bigger when the line goes up?",
  tag: "graph_as_picture",
  rounds: [
    { ride: "speed", start: 1, given: 1, tiles: ["climb", "level", "drop"], ans: ["level", "drop", "climb"], trap: ["level", "climb", "drop"], ask: "Doug likes it calm, then fast, then calm. Build his ride.", win: "The graph went up while the train went down. Up means faster." },
    { ride: "speed", start: 2, tiles: ["climb", "level", "drop"], ans: ["climb", "level", "drop", "drop"], trap: ["drop", "level", "climb", "climb"], ask: "The plans blew away. Only this speed graph is left. Rebuild it.", win: "Decreasing on the climb, constant on the level, increasing on the drop." },
    { ride: "dist", tiles: ["out", "down", "stop", "back"], ans: ["out", "stop", "back"], trap: ["out", "out", "down"], ask: "New label! This graph is distance from the station.", win: "Flat means it stood still. Down means it came back to the station." },
    { ride: "dist", tiles: ["out", "down", "stop", "back"], ans: ["out", "stop", "out", "back"], trap: ["out", "out", "out", "down"], ask: "It goes up, flat, up, then down. Make the car do it.", win: "Out, a stop, farther out, then partway back." },
    { alt: [
      { ride: "speed", start: 2, tiles: ["climb", "level", "drop", "launch", "brakes"], ans: ["launch", "level", "climb", "drop"], trap: ["climb", "level", "drop", "climb"], ask: "The mayor sat on the plans. Build any track with this speed graph." },
      { ride: "speed", start: 2, tiles: ["climb", "level", "drop", "launch", "brakes"], ans: ["drop", "climb", "level", "brakes"], trap: ["climb", "drop", "level", "drop"], ask: "Doug wants a wild one. Build any track with this speed graph." },
      { ride: "dist", tiles: ["out", "down", "stop", "back"], ans: ["out", "out", "stop", "back"], trap: ["out", "out", "out", "down"], ask: "The mayor timed a trip. Make the car do the same." }
    ] }
  ],
}));
