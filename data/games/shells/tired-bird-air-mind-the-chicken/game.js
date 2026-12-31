// Tired Bird Air: Mind the Chicken. Skill 6.RP.A.3-2. Ratio pairs lie on a straight line from (0, 0), and the steeper line is the stronger ratio.
// The slip: the plane (or the fuel) with the bigger first number wins, no matter what it takes to get there.
Sidekick.game(Sidekick.shell({
  shell: "tiredbird",
  title: "Tired Bird Air: Mind the Chicken",
  emoji: "🐔",
  premise: "An airline for birds who are tired of flying. Pick the plane that clears the giant blow-up chicken.",
  outro: "Compare two ratios at the same distance. Equal ratios lie on one straight line from (0, 0).",
  hint: "Bring both planes to the same number across. Which one is higher there?",
  tag: "bigger_amount_is_stronger",
  rounds: [
    { job: "climb", planes: [[4, 3], [2, 2]], rings: [8] },
    { job: "climb", planes: [[3, 2], [6, 3]], rings: [6, 12], ask: "Two rings this time. Which plane climbs more for its distance?" },
    { job: "climb", plain: true, planes: [[4, 6], [2, 2]], rings: [8], tag: "smaller_amount_is_stronger", ask: "Two new planes. Which one climbs more for its distance?", hint: "How high is each plane at 8 across?" },
    { job: "fuel", planes: [[4, 3], [6, 4]], rings: [8, 12], ask: "Fuel A: 3 syrup, 4 water. Fuel B: 4 syrup, 6 water. Which is stronger?" },
    { alt: [
      { job: "fuel", planes: [[5, 3], [3, 2]], rings: [9, 15], ask: "Fuel A: 3 syrup, 5 water. Fuel B: 2 syrup, 3 water. Which is stronger?" },
      { job: "fuel", plain: true, planes: [[2, 1], [4, 3]], rings: [8, 12], tag: "smaller_amount_is_stronger", ask: "Fuel A: 1 syrup, 2 water. Fuel B: 3 syrup, 4 water. Which is stronger?" },
      { job: "fuel", planes: [[5, 2], [2, 1]], rings: [6, 10], ask: "Fuel A: 2 syrup, 5 water. Fuel B: 1 syrup, 2 water. Which is stronger?" }] }
  ],
  spares: [
    { job: "climb", planes: [[8, 5], [4, 3]], rings: [8] },
    { job: "climb", planes: [[1, 2], [2, 3]], rings: [4, 6], ask: "Two rings this time. Which plane climbs more for its distance?" },
    { job: "dots", planes: [[6, 8], [4, 6]], rings: [2, 8], hint: "Start at (0, 0) and go to each dot. Which way is steeper?" },
    { job: "climb", plain: true, planes: [[5, 5], [2, 1]], rings: [6, 10], tag: "smaller_amount_is_stronger", ask: "Two rings this time. Which plane climbs more for its distance?" },
    { job: "dots", planes: [[9, 5], [6, 4]], rings: [3, 12], hint: "Start at (0, 0) and go to each dot. Which way is steeper?" }
  ],
}));
