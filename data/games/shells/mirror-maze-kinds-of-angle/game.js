// Mirror Maze: Kinds of Angle. Skill 4.G.A.1-2.
// Right, acute and obtuse angles: two rays leave one point and the child turns one of them to make the kind of angle asked for. The last rounds ask for the biggest acute angle and the smallest obtuse one, a click either side of a square corner.
// The known slip: judging an angle by how wide it looks without checking it against a square corner
Sidekick.game(Sidekick.shell({
  shell: "mirror",
  title: "Mirror Maze: Kinds of Angle",
  emoji: "🌟",
  premise: "Cubby is a square jelly between two beams of light. Turn one and see what it does to him!",
  outro: "Right is a square corner. Acute is smaller. Obtuse is wider.",
  hint: "Look at Cubby. Squeezed is acute, square is right, leaning back is obtuse.",
  tag: "judges_by_the_look",
  rounds: [
    { beam: "right", trap: 75 },
    { beam: "acute", trap: 105 },
    { beam: "obtuse", trap: 75 },
    { beam: "acute", edge: true, trap: 90 },
    { alt: [{ beam: "obtuse", edge: true, trap: 90 }, { beam: "acute", edge: true, trap: 90 }, { beam: "obtuse", edge: true, trap: 75 }, { beam: "acute", edge: true, trap: 105 }] },
  ],
}));
