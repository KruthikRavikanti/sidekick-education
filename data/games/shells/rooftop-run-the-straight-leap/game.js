// Rooftop Run: The Straight Leap. Skill 8.G.B.8-2. The distance between two points, with the Pythagorean theorem.
// The known slip: adding the legs, or stopping at 25 and never asking what number times itself makes it.
Sidekick.game(Sidekick.shell({
  shell: "rooftop",
  title: "Rooftop Run: The Straight Leap",
  emoji: "🎯",
  premise: "Fly straight from roof to roof on a cable. Cut it to the exact length first.",
  outro: "Square the legs, add them, then ask what times itself makes that. That is the leap.",
  hint: "Pour both leg squares into one. The side of the full square is the leap.",
  tag: "adds_the_legs",
  gear: ["🎧", "🪁", "🛹", "🧢", "📻", "🎒"],
  rounds: [
    { leap: [[1, 2], [4, 6]], trap: 7 },
    { leap: [[1, 1], [7, 9]], trap: 14 },
    { leap: [[-2, 1], [3, 13]], trap: 17, hint: "Legs first. How far is it from −2 to 3, and from 1 to 13?" },
    { leap: [[-6, 5], [6, -4]], trap: 21, hint: "The legs are 12 and 9. Square them, add them, find the side." },
    { alt: [
      { leap: [[5, -3], [-3, 3]], trap: 14 },
      { leap: [[-1, -2], [4, 10]], trap: 17 },
      { leap: [[-5, 9], [7, 4]], trap: 17 }
    ] }
  ],
}));
