// Rivals: Rematch. Skill 7.SP.B.4-2. Draw a fair conclusion: is the difference bigger than the usual wobble?
// The known slip: calling a winner from a tiny difference in one small sample.
Sidekick.game(Sidekick.shell({
  shell: "rivals",
  title: "Rivals: Rematch",
  emoji: "👑",
  premise: "One team is ahead today. Would it win again tomorrow? Run rematches before you hand over the crown.",
  outro: "If the winner keeps swapping, it is too close to call. A real difference wins again and again.",
  hint: "Play at least 4 rematches. Do the winners swap, or is it always the same team?",
  tag: "overstates_small_difference",
  rounds: [
    { kind: "again", topic: "Mean quiz scores", ask: "Volts won 80.2 to 80 and already ordered a parade. Are they really better?", a: 80.2, b: 80, s: 8, wins: "ABBABAAB", line: [60, 100, 10], names: ["Volts", "Tides"] },
    { kind: "again", topic: "Mean scores", ask: "Moths beat Yetis 82 to 60. Are they really better?", a: 82, b: 60, s: 4, wins: "AAAAAAAA", line: [50, 100, 10], names: ["Moths", "Yetis"] },
    { kind: "again", topic: "Mean shots made", ask: "Yard made 27 shots, Gym only 24. Is Yard really better?", a: 24, b: 27, s: 12, wins: "BABBAABA", line: [0, 50, 10], names: ["Gym", "Yard"] },
    { kind: "again", topic: "Mean throws in meters", ask: "Snails throw 13 meters, Comets 12. That is close! Is it a real difference?", a: 12, b: 13, s: 0.3, dp: 1, wins: "BBBBBBBB", line: [10, 15, 1], names: ["Comets", "Snails"] },
    { alt: [
      { kind: "again", topic: "Mean jumps in cm", ask: "Lefties jump 151 cm, righties 150. Are lefties really better?", a: 151, b: 150, s: 15, wins: "ABABBABA", line: [110, 190, 20], names: ["Lefties", "Righties"] },
      { kind: "again", topic: "Mean plant heights", ask: "Sun plants grew 26 cm, shade plants 14. Did the sun really help?", a: 14, b: 26, s: 3, wins: "BBBBBBBB", line: [0, 40, 10], names: ["Shade", "Sun"] },
      { kind: "again", topic: "Mean pages read", ask: "7B read 43 pages, 7A read 41. Is 7B really ahead?", a: 41, b: 43, s: 10, wins: "BAABABBA", line: [10, 70, 10], names: ["Room 7A", "Room 7B"] }
    ] }
  ],
}));
