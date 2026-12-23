// Corner Tear: Special Triangles. Skill 7.G.B.5-2.
// Unknown angles in right and isosceles triangles: the square corner is 90 without being told, and two matching corners share what is left of 180.
// The known slip: forgetting the square corner is 90, or giving all of what is left to one of two matching corners
Sidekick.game(Sidekick.shell({
  shell: "corners",
  title: "Corner Tear: Special Triangles",
  emoji: "📐",
  premise: "Square corners and matching corners. The straight-line trick still finds the missing ones!",
  outro: "A square corner is 90. Matching corners share what is left.",
  hint: "What do you know already? A square corner is 90. Matching corners are equal.",
  tag: "forgets_what_is_given",
  rounds: [
    { right: 30, trap: 150 },
    { iso: 40, trap: 140 },
    { right: 55, trap: 125 },
    { iso: 100, trap: 80 },
    { alt: [{ iso: 70, trap: 110 }, { right: 25, trap: 155 }, { iso: 110, trap: 70 }, { right: 40, trap: 140 }, { iso: 30, trap: 150 }] }
  ],
}));
