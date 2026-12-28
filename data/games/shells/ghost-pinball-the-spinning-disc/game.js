// Ghost Pinball: The Spinning Disc. Skill 8.G.A.3-2. Coordinates after a turn about the middle: 90, 180 and 270 degrees, both ways.
// The known slip: turning in the wrong direction.
Sidekick.game(Sidekick.shell({
  shell: "ghostpin",
  title: "Ghost Pinball: The Spinning Disc",
  emoji: "💿",
  premise: "The letters ride on a spinning disc. Launch the ball at the spot where each one will stop.",
  outro: "A quarter turn swaps the two numbers. The way it turns decides which one changes sign.",
  hints: ["Which way does the disc go? Follow the letter around its circle.", "Quarter turn: the numbers swap places. Half turn: both change sign."],
  tag: "rotates_wrong_direction",
  rounds: [
    { aim: [4, 1], turn: 90, ball: [7, -5] },
    { aim: [4, 2], turn: 180, ball: [-7, 4] },
    { aim: [-2, 4], turn: -90, ball: [-7, -4] },
    { aim: [3, -4], turn: 270, ball: [7, 4] },
    { alt: [{ aim: [-3, 2], turn: 90, ball: [7, -5] }, { aim: [-1, -4], turn: -90, ball: [7, 4] }, { aim: [-4, 3], turn: 180, ball: [7, 4] }] }
  ],
}));
