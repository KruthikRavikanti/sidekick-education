// Camp Sticks: Star Shapes. Skill 1.G.A.1-2. Draw a closed shape with a given number of straight sides and corners.
// The known slip: lines that do not connect, called a triangle.
Sidekick.game(Sidekick.shell({
  shell: "campsticks",
  title: "Camp Sticks: Star Shapes",
  emoji: "🌟",
  premise: "Draw lines from star to star. Close the shape and a star friend wakes up!",
  kind: "stars",
  outro: "Closed, with 3 straight sides: that is a triangle.",
  hint: "Count the lines. The last one goes back to the first star.",
  tag: "draws_open_figure",
  rounds: [
    { sides: 3, sky: 1 },
    { sides: 4, sky: 2, by: "both" },
    { sides: 3, sky: 3, by: "corners" },
    { sides: 5, sky: 4 },
    { alt: [
      { sides: 4, sky: 5, by: "corners" },
      { sides: 6, sky: 1 },
      { sides: 5, sky: 2, by: "both" }
    ] }
  ],
}));
