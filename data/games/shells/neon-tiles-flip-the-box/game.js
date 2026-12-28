// Neon Tiles: Flip the Box. Skill 7.EE.A.1-2. A minus outside the brackets flips every tile inside.
// The known slip: the sign of the second term is dropped, -2(3x - 4) = -6x - 8.
Sidekick.game(Sidekick.shell({
  shell: "neontiles",
  title: "Neon Tiles: Flip the Box",
  emoji: "👾",
  premise: "A box of tiles, a minus beam and a high score to beat. Copy the box, then flip everything in it.",
  outro: "The number outside multiplies every term inside, sign and all.",
  hints: ["How many copies does the number outside ask for?", "The minus is for the whole box. Flip the bars AND the squares."],
  tag: "dropped_sign_when_distributing",
  rounds: [
    { flip: [-2, 3, -4] },
    { flip: [-3, 2, 1] },
    { call: [-2, 1, -3], trap: [-2, -6] },
    { call: [-1, 2, 3], out: 5, trap: [-2, 8] },
    { alt: [{ call: [-3, -2, 4], trap: [6, 12] }, { call: [-4, 2, -1], trap: [-8, -4] }, { call: [-1, 3, -4], out: 2, trap: [-3, -2] }] }
  ],
}));
