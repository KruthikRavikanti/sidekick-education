// Choreo: Spin to the Spot. Skill 8.G.A.3-2. Coordinates after a turn round (0, 0).
// The known slip: turning the other way, or changing only one sign in a half turn.
Sidekick.game(Sidekick.shell({
  shell: "choreo",
  title: "Choreo: Spin to the Spot",
  emoji: "💿",
  premise: "The floor spins like a record. Light the tile where the dancer will land.",
  outro: "In a quarter turn, along becomes up. In a half turn, both numbers change sign.",
  hint: "Turn the whole L. The orange part and the pink part swap jobs.",
  tag: "turns_the_other_way",
  crews: ["🌙", "🌊", "🌸", "⭐", "🔥", "🍉"],
  rounds: [
    { spin: [2, 5], turn: 90, trap: [5, -2] },
    { spin: [4, 1], turn: 180, trap: [-4, 1], why: "Half a turn goes straight through the middle. Both numbers change sign." },
    { spin: [-3, 4], turn: -90, trap: [-4, -3] },
    { spin: [5, 2], turn: 270, trap: [-2, 5], why: "270 is three quarter turns. That lands where one quarter turn the other way would." },
    { alt: [
      { spin: [-2, -5], turn: 90, trap: [-5, 2] },
      { spin: [0, 4], turn: 90, trap: [4, 0] },
      { spin: [-6, 1], turn: -90, trap: [-1, -6] }
    ] }
  ],
}));
