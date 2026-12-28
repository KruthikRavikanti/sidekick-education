// Scout Report: One Wild Night. Skill 6.SP.B.5-4. One far-off value drags the mean away; the median stays with the crowd.
// The known slip: using the mean for data with an outlier.
Sidekick.game(Sidekick.shell({
  shell: "scoutreport",
  title: "Scout Report: One Wild Night",
  emoji: "☄️",
  premise: "One strange game can make a whole report lie. Find out which number to trust, then file it.",
  outro: "Even data: the mean is a good choice. One far-off number: trust the median.",
  hints: ["Look at the crowd first. Which number sits with them?", "The mean feels every game. The median only looks at the middle one."],
  tag: "mean_with_outlier",
  team: ["GLITCH", "MOTH", "TUESDAY", "SOCKS", "ECHO"],
  rounds: [
    { wild: [4, 6, 8, 10, 12], to: 10, max: 32, trap: 14, hint: "All 5 games share what one ball does. Send it far." },
    { report: [{ name: "Allowance, $", v: [5, 6, 6, 8, 50] }, { name: "Moth, points", v: [10, 11, 12, 13, 14] }] },
    { wild: [20, 22, 24, 26, 28], ball: 0, to: 20, max: 32, trap: 16, hint: "The mean has to drop by 4. All 5 games share that.", ask: "One game was played asleep. Drag it down until the mean is 20." },
    { report: [{ name: "Socks, points", v: [7, 8, 9, 9, 10, 11] }, { name: "Incomes, thousands", v: [30, 32, 35, 36, 400] }, { name: "Quiz scores", v: [2, 18, 19, 19, 20] }], ask: "Trust the mean, unless it got dragged away. Tag every line." },
    { alt: [
      { report: [{ name: "Ages at a party", v: [11, 12, 12, 13, 60] }, { name: "Heights, inches", v: [58, 59, 60, 61, 62] }, { name: "Echo, points", v: [1, 15, 16, 16, 17] }], ask: "Trust the mean, unless it got dragged away. Tag every line." },
      { report: [{ name: "Echo, points", v: [4, 6, 8, 10, 12] }, { name: "Homes, $ thousands", v: [200, 210, 220, 230, 900] }, { name: "Bus ride, minutes", v: [7, 8, 8, 8, 9] }], ask: "Trust the mean, unless it got dragged away. Tag every line." },
      { report: [{ name: "Quiz scores", v: [3, 17, 18, 18, 19] }, { name: "Views, thousands", v: [2, 3, 3, 4, 88] }, { name: "Echo, points", v: [12, 13, 14, 15, 16] }], ask: "Trust the mean, unless it got dragged away. Tag every line." }
    ] }
  ],
}));
