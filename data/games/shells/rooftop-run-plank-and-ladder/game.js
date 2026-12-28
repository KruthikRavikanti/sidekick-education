// Rooftop Run: Plank and Ladder. Skill 8.G.B.8-1. Draw the right triangle between two points: so many along, so many up.
// The known slip: counting the points touched, not the spaces crossed.
Sidekick.game(Sidekick.shell({
  shell: "rooftop",
  title: "Rooftop Run: Plank and Ladder",
  emoji: "🪁",
  premise: "Cross the city without touching the street. Lay a plank along and a ladder up, each exactly long enough.",
  outro: "Between any two points hides a right triangle. Subtract to find its legs.",
  hint: "From 1 to 4 is three spaces, not four points. Count the spaces.",
  tag: "counts_points_not_spaces",
  rounds: [
    { walk: [[1, 2], [4, 6]], ask: "Pizza on roof A, party on roof B. Set the plank and ladder.", trap: [4, 5] },
    { walk: [[2, 1], [8, 9]], ask: "Drummer on A, band on B. Set the plank and the ladder.", trap: [7, 9], hint: "How far is it from 2 to 8? And from 1 to 9?" },
    { walk: [[-2, 1], [3, 13]], ask: "The cat is on roof B. Again. Set the plank and ladder.", trap: [6, 13], hint: "From −2 to 0 is 2 spaces. From 0 to 3 is 3 more." },
    { walk: [[-4, 7], [4, 1]], ask: "Home is down at B. Set the plank and the ladder.", trap: [9, 7], hint: "B is lower, so the ladder goes down. A length is never negative." },
    { alt: [
      { walk: [[-5, -1], [4, 11]], ask: "The best sunset is on roof B. Set the plank and ladder.", trap: [10, 13] },
      { walk: [[6, -2], [-6, 3]], ask: "Nana has lemonade on roof B. Set the plank and ladder.", trap: [13, 6] },
      { walk: [[-3, 10], [5, -5]], ask: "The last train is way down at B. Set the plank and ladder.", trap: [9, 16] }
    ] }
  ],
}));
