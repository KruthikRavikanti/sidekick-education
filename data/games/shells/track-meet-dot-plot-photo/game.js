// Track Meet: Dot Plot Photo. Skill 6.SP.B.4-1. A dot plot needs an evenly spaced number line.
// The known slip: leaving a number off the line because nobody had it.
Sidekick.game(Sidekick.shell({
  shell: "trackmeet",
  title: "Track Meet: Dot Plot Photo",
  emoji: "📸",
  premise: "The number line is painted on the track. Send every runner to the right mark, then take the photo.",
  outro: "In a dot plot every number keeps its place, even when nobody has it.",
  hint: "Count along the marks. Every mark is one more, even the empty ones.",
  tag: "uneven_number_line",
  rounds: [
    { kind: "dots", vals: [2, 3, 3, 4, 4, 4, 6], ask: "The numbers say how many races each one won. Send them to their marks.", hint: "Nobody wears 5, but 5 still has a mark." },
    { kind: "dots", vals: [11, 12, 12, 15, 15, 16], ask: "Six runners, six ages. The line begins at 11. Place them all.", hint: "13 and 14 have marks too, and nobody on them." },
    { kind: "dots", vals: [0, 0, 1, 1, 1, 3, 6], ask: "Medals won last year. Yes, 0 counts. Place everyone." },
    { kind: "dots", vals: [10, 20, 20, 40, 40, 40, 70], step: 10, ask: "Minutes of practice. Here each mark is 10 more. Make the dot plot.", hint: "10, 20, 30, 40, 50. Say every ten, even the empty ones." },
    { alt: [
      { kind: "dots", vals: [5, 6, 6, 6, 8, 11, 11], ask: "Bananas eaten this week. The line begins at 5. Make the dot plot." },
      { kind: "dots", vals: [7, 10, 10, 11, 13, 13, 13], ask: "Hours of sleep before the race. The line begins at 7. Make the dot plot." },
      { kind: "dots", vals: [15, 20, 20, 30, 30, 45, 45], step: 5, ask: "Minutes to find both shoes. Each mark is 5 more. Make the dot plot." }] }
  ],
}));
