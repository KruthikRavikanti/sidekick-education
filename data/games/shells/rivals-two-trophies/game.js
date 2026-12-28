// Rivals: Two Trophies. Skill 7.SP.B.4-1. Compare two teams with a middle and a spread.
// The known slip: comparing one student from each team.
Sidekick.game(Sidekick.shell({
  shell: "rivals",
  title: "Rivals: Two Trophies",
  emoji: "🎯",
  premise: "Two trophies tonight: one for the higher team, one for the steadier team. Star players do not count double.",
  outro: "The middle says who is higher. The spread says who is steadier. One star says neither.",
  hints: ["The middle player has 4 players on each side.", "The steadier team has the shorter box around its middle half."],
  tag: "compares_single_points",
  rounds: [
    { kind: "award", topic: "Quiz scores", ask: "One Tide scored 99 and wants every trophy. Who is higher in the middle? Who is steadier?", A: [77, 79, 79, 80, 82, 84, 85, 85, 88], B: [58, 65, 65, 70, 75, 81, 85, 85, 99], line: [50, 100, 10], names: ["Volts", "Tides"] },
    { kind: "award", topic: "Minutes per puzzle", ask: "Puzzle night! Who takes longer in the middle? Who is steadier?", A: [6, 10, 10, 14, 24, 32, 36, 36, 40], B: [15, 17, 17, 18, 19, 20, 21, 21, 48], line: [0, 50, 10], names: ["Moths", "Yetis"] },
    { kind: "award", topic: "City heat in °F", ask: "Which bag do you pack? Which city is hotter in the middle? Which is steadier?", A: [65, 67, 67, 69, 70, 71, 73, 73, 75], B: [50, 55, 55, 62, 70, 78, 84, 84, 90], line: [40, 100, 10], names: ["Brell", "Oskby"] },
    { kind: "award", topic: "Goals this season", ask: "A Snail scored 38 goals and talks about it nonstop. Who is higher in the middle? Steadier?", A: [4, 6, 6, 8, 10, 12, 14, 14, 38], B: [14, 16, 16, 18, 20, 22, 24, 24, 26], line: [0, 40, 10], names: ["Snails", "Comets"] },
    { alt: [
      { kind: "award", topic: "Jump heights in cm", ask: "One Lefty jumped 68 cm. Once. Who is higher in the middle? Who is steadier?", A: [30, 32, 32, 34, 36, 38, 40, 40, 68], B: [30, 36, 36, 42, 48, 54, 58, 58, 62], line: [20, 70, 10], names: ["Lefties", "Righties"] },
      { kind: "award", topic: "Pages read", ask: "The library gives two trophies. Who reads more in the middle? Who is steadier?", A: [31, 33, 33, 35, 36, 38, 39, 39, 41], B: [8, 14, 14, 18, 24, 30, 34, 34, 56], line: [0, 60, 10], names: ["Room 7A", "Room 7B"] },
      { kind: "award", topic: "Shots made", ask: "Gym or Yard? Who makes more shots in the middle? Who is steadier?", A: [12, 18, 18, 24, 30, 38, 42, 42, 58], B: [26, 28, 28, 29, 30, 31, 32, 32, 34], line: [0, 60, 10], names: ["Gym", "Yard"] }
    ] }
  ],
}));
