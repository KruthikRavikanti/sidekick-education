// Laser Harp: Same Shape. Skill 8.G.A.5-3. Two matching angles are enough for two triangles to have the same shape.
// The known slip: using one angle only, or not finding the third.
Sidekick.game(Sidekick.shell({
  shell: "laserharp",
  title: "Laser Harp: Same Shape",
  emoji: "🎸",
  premise: "The big triangle over the stage needs a small twin. Swing two beams until the shape matches.",
  outro: "Two matching angles and the third has no choice. Same shape, any size.",
  hint: "All three angles add up to 180°. Two of them decide the third.",
  tag: "aa_one_angle_only",
  rounds: [
    { tri: "build", big: [40, 60], trap: [40, 90], hint: "Give your triangle the same two angles as the big one." },
    { tri: "break", big: [50, 60], trap: 60, hint: "The locked corner still matches. Swing the other beam anywhere else." },
    { tri: "lock", big: [40, 60], keep: 80, trap: 80, hint: "What is the third angle of the big one? It adds up to 180°." },
    { tri: "sort", big: [40, 60], plates: [[40, 70], [40, 80], [50, 60], [60, 80]], trap: [0, 1], hint: "The big one has 40°, 60° and 80°. Find each third angle." },
    { alt: [
      { tri: "lock", big: [35, 65], keep: 80, trap: 80 },
      { tri: "sort", big: [50, 70], plates: [[50, 60], [50, 80], [60, 70], [40, 70]], trap: [0, 1] },
      { tri: "lock", big: [30, 80], keep: 70, trap: 70 }
    ] }
  ],
}));
