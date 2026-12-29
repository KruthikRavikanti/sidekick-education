// Free Throw Lab: Build the Experiment. Skill 7.SP.C.8-3. Design a simulation: a wheel, the spins in one trial, and many trials.
// Round 1 opens only the lever (how many trials), round 2 the paint on the wheel, round 3 the number of wheels, rounds 4 and 5 all of it.
// The known slip: running it only a few times.
Sidekick.game(Sidekick.shell({
  shell: "freethrow",
  title: "Free Throw Lab: Build the Experiment",
  emoji: "🌧️",
  premise: "Two shots in a row? Rain all weekend? Build a machine that plays it out hundreds of times.",
  outro: "Match the wheel to the chance, one spin for each part, and run many trials.",
  hints: ["Every wheel shows the chance of one single part.", "One trial needs one wheel for every part. Then run 50 trials or more."],
  tag: "too_few_trials",
  rounds: [
    { kind: "sim", p: 0.5, k: 2, day: "day", what: "rain on both days", q: "Rain: a 50% chance on each of 2 days. How often on both?" },
    { kind: "sim", p: 0.7, k: 2, day: "shot", what: "both shots in", q: "Bolt makes 70% of its shots. How often does it make 2 in a row?" },
    { kind: "sim", p: 0.4, k: 3, day: "bus", what: "all 3 buses late", q: "Each bus is late 40% of the time. How often are 3 buses in a row late?" },
    { kind: "sim", p: 0.9, k: 4, day: "shot", what: "4 in a row", q: "Swish makes 90% of its shots. How often does it make 4 in a row?" },
    { alt: [
      { kind: "sim", p: 0.6, k: 2, day: "game", what: "both games won", q: "A team wins 60% of its games. How often does it win 2 in a row?" },
      { kind: "sim", p: 0.8, k: 3, day: "shot", what: "all 3 shots in", q: "Rusty got fixed: 80% go in now. How often does it make 3 in a row?" },
      { kind: "sim", p: 0.3, k: 2, day: "day", what: "snow on both days", q: "Snow: a 30% chance on each of 2 days. How often on both?" }
    ] }
  ],
}));
