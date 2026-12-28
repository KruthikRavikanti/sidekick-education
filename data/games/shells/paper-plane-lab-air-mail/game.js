// Paper Plane Lab: Air Mail. Skill 7.SP.B.4-1. Compare samples by their middle and their spread, not by one throw.
// The known slip: comparing a single data point, the one dream throw.
Sidekick.game(Sidekick.shell({
  shell: "planelab",
  title: "Paper Plane Lab: Air Mail",
  emoji: "✉️",
  premise: "Three paper planes, one important letter. Test them, watch where they land, and pick the one you trust.",
  outro: "Trust the plane with the right middle and a small spread. One dream throw proves nothing.",
  hint: "Throw every plane at least 4 times. Which one keeps landing in the strip?",
  tag: "compares_single_points",
  rounds: [
    { kind: "mail", zone: [18, 22], bait: 0, ask: "Nia forgot her glasses. Her window is 18 to 22 m away. Which plane brings the letter?", planes: [
      { name: "Bolt", t: [20, 9, 29, 13, 25, 16], s: [11, 27, 19, 7, 25] },
      { name: "Drift", t: [19, 21, 20, 22, 18, 20], s: [20, 21, 19, 22, 20] },
      { name: "Napkin", t: [11, 12, 10, 12, 11, 13], s: [12, 11, 13, 10, 12] } ] },
    { kind: "mail", zone: [10, 14], bait: 2, ask: "Grandpa is on his porch, 10 to 14 m away. Which plane brings him the crossword?", planes: [
      { name: "Hawk", t: [21, 22, 20, 22, 21, 23], s: [22, 21, 20, 23, 22] },
      { name: "Bean", t: [11, 13, 12, 10, 14, 12], s: [12, 13, 11, 12, 15] },
      { name: "Wild", t: [12, 24, 4, 19, 6, 27], s: [22, 5, 13, 26, 3] } ] },
    { kind: "mail", zone: [20, 32], place: "island", bait: 1, ask: "The island starts at 20 m. Every letter that falls short gets wet. Which plane do you trust?", planes: [
      { name: "Crane", t: [22, 25, 24, 23, 26, 24], s: [24, 23, 26, 25, 22] },
      { name: "Flash", t: [31, 12, 17, 9, 22, 14], s: [13, 18, 29, 10, 16] },
      { name: "Steady", t: [16, 17, 15, 16, 17, 16], s: [16, 17, 15, 17, 16] } ] },
    { kind: "mail", zone: [13, 17], bait: 2, ask: "The party tent is 13 to 17 m away. Two planes have the same middle. Which one do you trust?", planes: [
      { name: "Rocket", t: [26, 27, 25, 28, 26, 27], s: [27, 26, 28, 25, 26] },
      { name: "Leaf", t: [14, 16, 15, 16, 14, 15], s: [15, 14, 16, 15, 17] },
      { name: "Bounce", t: [15, 5, 25, 20, 10, 15], s: [6, 24, 16, 9, 21] } ] },
    { alt: [
      { kind: "mail", zone: [22, 26], bait: 1, ask: "The lighthouse is 22 to 26 m away. Which plane takes the storm report?", planes: [
        { name: "Moth", t: [13, 14, 12, 13, 15, 14], s: [14, 13, 12, 15, 13] },
        { name: "Zig", t: [24, 10, 31, 15, 28, 12], s: [12, 30, 23, 9, 17] },
        { name: "Kite", t: [23, 25, 24, 22, 26, 24], s: [24, 23, 25, 26, 24] } ] },
      { kind: "mail", zone: [8, 12], bait: 0, ask: "Your neighbor is 8 to 12 m away and needs sugar news. Which plane do you trust?", planes: [
        { name: "Flip", t: [10, 21, 3, 17, 25, 6], s: [19, 4, 11, 24, 16] },
        { name: "Pebble", t: [9, 10, 11, 9, 12, 10], s: [10, 9, 11, 10, 12] },
        { name: "Glide", t: [18, 17, 19, 18, 17, 18], s: [18, 19, 17, 18, 17] } ] },
      { kind: "mail", zone: [18, 32], place: "island", bait: 2, ask: "The island starts at 18 m. Which plane keeps the invitation dry?", planes: [
        { name: "Duck", t: [13, 14, 12, 14, 13, 15], s: [14, 13, 15, 12, 14] },
        { name: "Heron", t: [21, 23, 20, 24, 22, 21], s: [22, 21, 24, 20, 23] },
        { name: "Comet", t: [30, 11, 16, 8, 26, 13], s: [12, 17, 28, 9, 15] } ] }
    ] }
  ],
}));
