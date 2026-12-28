// Track Meet: Equal Hurdles. Skill 6.SP.B.4-2. A histogram has equal bins and touching bars.
// The known slip: bins of different widths, such as 0 to 9, 10 to 19, 20 to 39.
Sidekick.game(Sidekick.shell({
  shell: "trackmeet",
  title: "Track Meet: Equal Hurdles",
  emoji: "📊",
  premise: "Runners drop from the gate into bins. Set the hurdles so that every bin is fair.",
  outro: "Histogram bins are equally wide, and the bars touch.",
  hint: "Measure each bin from hurdle to hurdle. Are they all the same?",
  tag: "unequal_bins",
  rounds: [
    { kind: "bins", lo: 0, hi: 30, walls: [10, 20], start: [5, 25], trap: [10, 25], vals: [2, 4, 7, 11, 12, 14, 16, 18, 21, 24, 27], ask: "Fans waited 0 to 30 minutes for fries. Make 3 equal bins." },
    { kind: "bars", lo: 0, w: 10, n: 3, vals: [3, 8, 10, 12, 15, 19, 20, 26], trap: [3, 4, 1], ask: "Songs on each runner's list. The bins are set. How tall is each bar?", hint: "10 goes in the bin 10 to 19, not in 0 to 9." },
    { kind: "bins", lo: 0, hi: 60, walls: [20, 40], start: [10, 30], trap: [10, 20], vals: [4, 9, 15, 18, 22, 25, 31, 34, 38, 41, 47, 58], ask: "Practice took 0 to 60 minutes. Two hurdles. Make 3 equal bins.", hint: "60 shared by 3 bins is 20 each." },
    { kind: "bars", lo: 50, w: 10, n: 4, vals: [52, 55, 60, 61, 64, 68, 70, 75, 88], trap: [3, 4, 1, 1], ask: "Coach scores from 50 to 89. Raise the four bars. Watch the edges.", hint: "60 begins a new bin. So does 70." },
    { alt: [
      { kind: "bins", lo: 0, hi: 40, walls: [10, 20, 30], start: [5, 15, 20], trap: [10, 20, 35], vals: [3, 6, 11, 14, 17, 19, 22, 28, 33, 37], ask: "Laps run this month, 0 to 40. Three hurdles. Make 4 equal bins." },
      { kind: "bins", lo: 20, hi: 80, walls: [35, 50, 65], start: [30, 40, 50], trap: [30, 40, 65], vals: [22, 27, 31, 36, 42, 44, 48, 52, 57, 61, 70, 78], tick: 10, ask: "Ages at the fun run, 20 to 80. Three hurdles. Make 4 equal bins." },
      { kind: "bars", lo: 0, w: 5, n: 4, vals: [1, 4, 5, 6, 9, 10, 10, 13, 17], trap: [3, 4, 1, 1], ask: "Water bottles lost this year. Each bin is 5 wide. Raise the four bars." }] }
  ],
}));
