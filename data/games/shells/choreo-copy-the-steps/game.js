// Choreo: Copy the Steps. Skill 8.G.A.2-2. Describe the move, or the two moves, exactly.
// The known slip: "it moved over", with the space between the shapes for the distance, or the wrong line or center.
Sidekick.game(Sidekick.shell({
  shell: "choreo",
  title: "Choreo: Copy the Steps",
  emoji: "📝",
  premise: "Another crew wants your routine. Write step cards so exact that they land on every teal mark.",
  outro: "A slide needs how far and which way. A flip needs its line. A turn needs its center and its size.",
  hint: "Follow one dancer, from A to the teal A.",
  tag: "vague_or_wrong_line",
  crews: ["🍉", "🌙", "🌊", "🔥", "🌸", "⭐"],
  rounds: [
    { steps: [[-5, 1], [-3, 1], [-5, 4]], moves: [{ slide: [5, 0] }], trap: [{ slide: [3, 0] }], why: "3 is the empty space between them. Count from A to the teal A." },
    { steps: [[1, 1], [4, 1], [1, 5]], moves: [{ flip: "h", at: 0 }], trap: [{ flip: "v", at: 0 }], why: "Which line is the mirror? It sits halfway between A and the teal A." },
    { steps: [[1, 1], [5, 1], [5, 3]], moves: [{ turn: 90, at: [0, 0] }], trap: [{ turn: -90, at: [0, 0] }], why: "Same center, other way round. Watch where A has to go." },
    { steps: [[-4, 1], [-1, 1], [-4, 3]], moves: [{ flip: "v", at: 0 }, { slide: [0, -5] }], trap: [{ flip: "v", at: 0 }, { slide: [0, -3] }], given: 1, why: "3 is the empty space between them. Count how far A itself drops." },
    { alt: [
      { steps: [[-5, 2], [-2, 2], [-2, 4]], moves: [{ flip: "h", at: 0 }, { slide: [6, 0] }], trap: [{ flip: "h", at: 0 }, { slide: [3, 0] }] },
      { steps: [[1, 2], [4, 2], [1, 4]], moves: [{ flip: "v", at: 0 }, { slide: [0, -6] }], trap: [{ flip: "v", at: 0 }, { slide: [0, -4] }] },
      { steps: [[1, 1], [3, 1], [1, 5]], moves: [{ turn: 90, at: [0, 0] }, { slide: [0, -4] }], trap: [{ turn: -90, at: [0, 0] }, { slide: [0, -4] }] }
    ] }
  ],
}));
