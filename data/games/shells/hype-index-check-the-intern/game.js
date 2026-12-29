// Hype Index: Check the Intern. Skill 8.SP.A.2-2. Judge how well a line fits.
// The known slip: forcing the line through the origin. Some lines here are fine and must be left alone.
Sidekick.game(Sidekick.shell({
  shell: "hypeindex",
  title: "Hype Index: Check the Intern",
  emoji: "🔎",
  premise: "The intern draws a line for every cloud, and loves to start at zero. Test each one. Fix it, or sign it off.",
  outro: "Look at the misses. Small ones on both sides mean a good fit, wherever the line starts.",
  hint: "Press the stretch test. Are the misses small, and on both sides?",
  tag: "forces_the_origin",
  tone: 4,
  rounds: [
    { judge: [[1, 37], [1.5, 51], [2, 43], [3, 46], [4, 63], [5, 65], [6, 58], [7.5, 79], [8, 63], [8.5, 81]], line: [0, 16], ans: [8, 8] },
    { judge: [[0.5, 41], [1, 26], [1.5, 41], [2, 31], [3.5, 41], [4, 53], [4.5, 42], [5.5, 49], [6, 62], [8, 74]], line: [6, 9], ans: [6, 9], trap: [0, 15], hint: "Test it first. A line that already fits can stay." },
    { judge: [[1, 34], [3, 32], [3.5, 47], [4, 37], [5.5, 46], [6, 62], [7, 68], [7.5, 56], [8, 76], [8.5, 63]], line: [10, 0], ans: [4, 12], why: "Flat? The dots climb. Left dots are below it, right dots are above it." },
    { judge: [[1, 70], [2, 66], [2.5, 78], [4, 53], [4.5, 64], [6, 57], [7, 37], [7.5, 45], [8.5, 29], [9, 39]], line: [6, 6], ans: [17, -12], x: ["days", 10, 1], why: "These dots fall as the days go by. The line climbs." },
    { alt: [
      { judge: [[0.5, 51], [1, 39], [2, 60], [3, 46], [5, 51], [6, 67], [7, 69], [8, 60], [9, 74], [9.5, 64]], line: [0, 14], ans: [9, 5] },
      { judge: [[0.5, 30], [2, 52], [3, 56], [3.5, 46], [4, 58], [4.5, 49], [5.5, 67], [6, 52], [6.5, 72], [9.5, 72]], line: [7, 9], ans: [7, 9], trap: [0, 16] },
      { judge: [[1, 23], [2.5, 42], [3, 31], [4, 48], [5, 37], [5.5, 50], [6, 39], [7, 42], [8, 60], [9, 60]], line: [0, 12], ans: [6, 5] }
    ] }
  ],
}));
