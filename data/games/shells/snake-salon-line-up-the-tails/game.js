// Snake Salon: Line Up the Tails. Skill 1.MD.A.1-1. Order three objects by length. The known slip: comparing where the tips end without lining up the tails.
Sidekick.game(Sidekick.shell({
  shell: "snakesalon",
  title: "Snake Salon: Line Up the Tails",
  emoji: "🐍",
  premise: "Three snakes want the right couch. Pull the tails to the wall, then see who is long!",
  outro: "Tails at the same wall. Then the noses show who is longest.",
  hint: "Push every tail to the gold wall. Then compare the noses.",
  tag: "compares_tips_not_lengths",
  wall: "#a7dcc8",
  rounds: [
    { line: [40, 62, 51], at: [30, 4, 14] },
    { line: [56, 34, 46], at: [22, 40, 10] },
    { line: [24, 56, 40], at: [48, 8, 40], cubes: 8, down: true },
    { clue: ["Lou", "Pip", "Max"], mix: ["Max", "Lou", "Pip"], trap: ["Pip", "Lou", "Max"], hint: "Nobody is shorter than Lou. Start with Lou." },
    { alt: [{ line: [54, 48, 60], at: [20, 34, 4] }, { line: [44, 58, 50], at: [38, 2, 26], down: true }, { line: [60, 42, 52], at: [6, 40, 22] }] }
  ],
}));
