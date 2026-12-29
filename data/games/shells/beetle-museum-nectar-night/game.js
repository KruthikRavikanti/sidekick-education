// Beetle Museum: Nectar Night. Skill 5.MD.B.2-1.
// The known slip: bigger bottom is bigger.
Sidekick.game(Sidekick.shell({
  shell: "beetlemuseum",
  title: "Beetle Museum: Nectar Night",
  emoji: "🍯",
  velvet: "gold",
  drink: true,
  premise: "Who drank how much nectar? Cut the line, hang the tags and line up the cups before sunrise.",
  outro: "More parts means smaller parts, so 1/8 comes before 1/4.",
  hint: "Cut into 8 parts. 1/8 is one part, 1/4 is two parts, 1/2 is four parts.",
  tag: "bigger_bottom_is_bigger",
  rounds: [
    { plot: 8, cut: true, tags: ["1/2", "1/4", "1/8"], trap: [1, 2, 4] },
    { plot: 8, cut: true, show: ["1/2"], pins: ["1/8", "1/4", "1/4", "1/2", "3/8"], trap: [4, 2, 2, 1, 3], why: "1/8 is one small part. It comes first, not last." },
    { plot: 4, cut: true, tags: ["3/4", "1/4", "1/2"], pins: ["1/2", "1/4", "1/2"], crown: "most", trap: [3, 2, 1, 1, 2, 1, 1] },
    { plot: 8, cut: true, show: ["1/2"], pins: ["5/8", "3/4", "1/2", "5/8", "7/8"], crown: "shortest", trap: [6, 5, 4, 6, 7, 4], why: "3/4 is 6 eighths. That is more than 5/8." },
    { alt: [
      { plot: 8, cut: true, tags: ["1/4", "1/8", "1/2"], pins: ["1/8", "3/8", "1/4", "1/8"], crown: "shortest", trap: [2, 4, 1, 4, 3, 2, 4, 1] },
      { plot: 8, cut: true, tags: ["1/8", "3/4", "1/4"], pins: ["3/4", "1/8", "5/8", "3/4"], crown: "most", trap: [2, 6, 1, 6, 2, 5, 6, 6] },
      { plot: 8, cut: true, tags: ["1/2", "1/8", "3/8"], pins: ["3/8", "1/2", "1/8", "3/8"], crown: "shortest", trap: [1, 4, 3, 3, 1, 4, 3, 1] },
    ] },
  ],
}));
