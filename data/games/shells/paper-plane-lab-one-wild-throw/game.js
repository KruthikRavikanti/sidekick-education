// Paper Plane Lab: One Wild Throw. Skill 6.SP.B.5-4. When one value is far off, the median tells what is typical.
// The known slip: using the mean although one wild value drags it away.
Sidekick.game(Sidekick.shell({
  shell: "planelab",
  title: "Paper Plane Lab: One Wild Throw",
  emoji: "🌬️",
  premise: "Whoosh! One throw catches the wind. Lay the landing mat where the next five planes will really come down.",
  outro: "One wild throw drags the mean along. The median stays with the crowd.",
  hint: "Where do most of the planes stick in the floor? Put the mat there.",
  tag: "mean_with_outlier",
  rounds: [
    { kind: "mat", t: [9, 11, 10, 30, 10], gust: 3, s: [10, 9, 11, 10, 12] },
    { kind: "mat", t: [22, 20, 2, 21, 20], gust: 2, s: [20, 21, 19, 22, 20], ask: "One throw gets slapped down by the wind. Where do you lay the mat for the next five?" },
    { kind: "mat", t: [15, 12, 14, 16, 18], trap: 18, s: [15, 14, 16, 15, 13], tag: "only_the_last_throw" },
    { kind: "mat", t: [7, 27, 6, 8, 7], gust: 1, s: [7, 8, 6, 7, 9], ask: "The wind is back. These planes carry eggs. Where does the mat go?" },
    { alt: [
      { kind: "mat", t: [14, 16, 15, 15, 30], gust: 4, s: [15, 14, 16, 15, 13] },
      { kind: "mat", t: [24, 25, 3, 23, 25], gust: 2, s: [24, 25, 23, 24, 26], ask: "One throw gets slapped down by the wind. Where do you lay the mat for the next five?" },
      { kind: "mat", t: [10, 30, 12, 11, 12], gust: 1, s: [12, 11, 13, 12, 10] }
    ] }
  ],
}));
