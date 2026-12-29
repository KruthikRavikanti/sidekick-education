// Hype Index: Lay the Beam. Skill 8.SP.A.2-1. Draw a line that fits the data, by eye.
// The known slip: joining the first and the last point. In every round those two sit off to one side.
Sidekick.game(Sidekick.shell({
  shell: "hypeindex",
  title: "Hype Index: Lay the Beam",
  emoji: "⚡",
  premise: "Lay a beam of light through a cloud of dots. Every dot pulls on it. Find the spot where it hangs still.",
  outro: "A good line has about as many dots above as below, all the way along. It may touch none of them.",
  hint: "Count the dots above. Count the dots below. Make them about the same.",
  tag: "first_to_last",
  tone: 3,
  rounds: [
    { beam: [[0.5, 7], [1.5, 35], [2, 22], [2.5, 39], [4, 50], [4.5, 35], [5.5, 62], [7, 71], [8, 58], [9, 62]], ans: [3, 16], ask: "The shop needs one line for its prices. Lay the beam." },
    { beam: [[0.5, 94], [1, 72], [2, 61], [2.5, 80], [3.5, 54], [5.5, 43], [6.5, 37], [7.5, 48], [8.5, 44], [9.5, 40]], ans: [17, 5], ask: "Old pairs get cheaper. Lay one line through them all.", x: ["days", 10, 1] },
    { beam: [[1, 17], [1.5, 48], [2, 23], [3, 28], [3.5, 53], [4.5, 59], [5, 34], [7, 68], [8.5, 70], [9, 47]], ans: [6, 13], hint: "The first and last dots both sit low. Do not trust just those two." },
    { beam: [[1, 55], [2, 75], [3.5, 65], [4, 41], [4.5, 60], [5, 37], [5.5, 52], [6.5, 49], [7, 24], [7.5, 17]], ans: [15, 3], ask: "What is an old pair worth? Lay the beam through the middle.", x: ["days", 10, 1], hint: "Balance the left half. Then balance the right half." },
    { alt: [
      { beam: [[1, 29], [2, 15], [2.5, 35], [4, 33], [4.5, 53], [5, 40], [6, 66], [7, 54], [8, 62], [8.5, 85]], ans: [2, 17] },
      { beam: [[0.5, 64], [1.5, 62], [2.5, 63], [3, 80], [4, 74], [5.5, 49], [6, 63], [7.5, 64], [9, 52], [9.5, 29]], ans: [16, 8], x: ["days", 10, 1] },
      { beam: [[1, 21], [1.5, 42], [2.5, 48], [3, 37], [4, 60], [5, 65], [7, 63], [8, 69], [8.5, 90], [9, 72]], ans: [5, 18] }
    ] }
  ],
}));
