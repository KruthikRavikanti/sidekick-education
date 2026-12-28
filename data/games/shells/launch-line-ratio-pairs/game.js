// Launch Line: Ratio Pairs. Skill 6.RP.A.3-2. Pairs with the same ratio sit on one line from (0, 0).
// The known slips: adding the same amount instead of multiplying, and "more glow" when the water is not the same.
Sidekick.game(Sidekick.shell({
  shell: "launchline",
  title: "Launch Line: Ratio Pairs",
  emoji: "🛰",
  premise: "Tonight you run the drone show. Fly each pair of numbers to its spot, then fire the laser.",
  outro: "Pairs with the same ratio make one straight line through (0, 0). A steeper line is a stronger mix.",
  hint: "Go across first, then up. Then look for one line from the pad.",
  tag: "ratio_line_not_seen",
  rounds: [
    { fly: [[2, 3], [4, 6], [6, 9]], trap: 7, grid: [10, 10, 2, 2], axes: ["water", "glow"], ask: "Same glow paint, three sizes. Fly to (2, 3), (4, 6) and (6, 9).", win: "One straight line, right through (0, 0). Every pair is 2 to 3." },
    { fly: [[2, 1], [4, 2], [8, 4]], hide: 1, trap: 6, grid: [10, 10, 2, 2], axes: ["water", "glow"], ask: "A softer glow. Same mix every time. Where does the last drone go?", win: "Water 8, glow 4. Still half, still on the line.", why: "Adding 4 to both changes the mix. Keep the glow half of the water." },
    { mixes: [[2, 3], [3, 5]], grid: [18, 12, 3, 3], axes: ["water", "glow"], ask: "Mix A: 2 glow, 3 water. Mix B: 3 glow, 5 water. Which is brighter?", win: "At 15 water, A has 10 glow and B has 9. Mix A is brighter." },
    { fly: [[3, 4], [6, 8], [9, 12]], hide: 1, trap: 11, grid: [12, 12, 3, 2], axes: ["water", "glow"], ask: "3 water needs 4 glow. Fly all three drones.", win: "9 water needs 12 glow. Three times both numbers.", why: "One more batch is 3 more water and 4 more glow. Not 3 more of both." },
    { alt: [
      { mixes: [[3, 4], [4, 6]], grid: [16, 12, 2, 2], axes: ["water", "glow"], ask: "Mix A: 3 glow, 4 water. Mix B: 4 glow, 6 water. Which is brighter?" },
      { mixes: [[1, 2], [4, 6]], grid: [12, 10, 2, 2], axes: ["water", "glow"], ask: "Mix A: 1 glow, 2 water. Mix B: 4 glow, 6 water. Which is brighter?" },
      { mixes: [[5, 4], [7, 6]], grid: [16, 18, 2, 3], axes: ["water", "glow"], ask: "Mix A: 5 glow, 4 water. Mix B: 7 glow, 6 water. Which is brighter?" },
    ] },
  ],
}));
