// Garden Plots: Fence It. Skill 3.OA.B.5-3.
// The distributive property (6 x 7 = 5 x 7 + 1 x 7), played by fencing a garden bed into two easier beds.
// Buying seeds for only one of the two parts (6 x 7, "35") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "garden",
  title: "Garden Plots: Fence It",
  emoji: "🌻",
  premise: "This bed is big! Cut it in two with the fence, then buy the seeds.",
  outro: "Cut a big bed in two. Add both parts.",
  hint: "Find the seeds for the top part. Then the bottom part. Put them together.",
  tag: "multiplies_one_part",
  rounds: [
    { seeds: [6, 7], fence: 5, trap: 35 },
    { seeds: [6, 8], fence: 5, trap: 40 },
    { seeds: [6, 6], fence: 5, trap: 30 },
    { seeds: [6, 9], trap: 45 },
    { alt: [{ seeds: [6, 7], trap: 35 }, { seeds: [6, 8], trap: 40 }, { seeds: [6, 9], trap: 45 }, { seeds: [5, 9], trap: 27 }] },
  ],
}));
