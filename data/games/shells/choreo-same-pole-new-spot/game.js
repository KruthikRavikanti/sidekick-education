// Choreo: Same Pole, New Spot. Skill 8.G.A.1-1. A slide, a turn or a flip never changes a length.
// The known slip: thinking a turned pole gets longer or shorter (counting the tiles it crosses, or adding the slide).
Sidekick.game(Sidekick.shell({
  shell: "choreo",
  title: "Choreo: Same Pole, New Spot",
  emoji: "🪩",
  premise: "A rooftop crew dances with glow poles. Set the landing pole to the right length before they arrive.",
  outro: "Slides, turns and flips move a shape. They never stretch it.",
  hint: "The dancers never let go. Count the lit pieces on the pole they hold.",
  tag: "move_changes_length",
  rounds: [
    { pole: [[-1, -1], [5, -1]], move: { turn: 90, at: [-1, -1] }, trap: [7] },
    { pole: [[1, -4], [1, 1]], move: { turn: 53.13010235415598, at: [1, -4] }, trap: [4], ask: "The crew turns left round the pin. Set the landing pole.", why: "It crosses only 4 tiles sideways, but it leans. Count the lit pieces on the pole." },
    { pole: [[-5, -3], [-2, -3], [-5, 2]], move: { flip: "v", at: 0 }, trap: [5, 3], why: "A flip does not swap them. A stays 3 and B stays 5." },
    { pole: [[-5, 1], [-1, 4]], move: { slide: [3, -5] }, trap: [8], why: "Sliding 3 over moves the pole. It does not add 3 to it." },
    { alt: [
      { pole: [[-5, 1], [-1, 4]], move: { turn: -90, at: [0, 0] }, trap: [4] },
      { pole: [[-5, -1], [-5, -5], [-1, 2]], move: { flip: "v", at: 0 }, trap: [5, 4] },
      { pole: [[1, 1], [1, 5]], move: { turn: 180, at: [0, 0] }, trap: [8] }
    ] }
  ],
}));
