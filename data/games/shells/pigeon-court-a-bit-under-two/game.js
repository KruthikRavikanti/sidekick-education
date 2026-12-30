// Pigeon Court: A Bit Under Two. Skill 5.NF.A.2-2. 7/8 and 5/6 are both under 1, so together they are under 2.
// The slip: rounding everything up, so two parts under 1 make 2 or more.
Sidekick.game(Sidekick.shell({
  shell: "pigeoncourt",
  sky: "blue",
  title: "Pigeon Court: A Bit Under Two",
  emoji: "🌻",
  premise: "Two jars of seeds, both not quite full. Which birds in court cannot be right?",
  outro: "Each jar is under 1. So two jars together are under 2.",
  hint: "Look at what is missing in each jar.",
  tag: "rounds_everything_up",
  rounds: [
    { tube: [[5, 6], [3, 4]], ask: "{5/6} jar and {3/4} jar go in the tall glass. Where will the seeds end?" },
    { jars: [[7, 8], [4, 5]], ask: "Gus says {7/8} and {4/5} make 2 full jars. Fill them and see!" },
    { doors: [[3, 4], [7, 8]], claims: ["2 1/8", "10/12", "1 5/8"], ask: "{3/4} + {7/8}. Drop every bird that cannot be right!" },
    { tube: [[7, 8], [1, 3]], ask: "{7/8} jar and {1/3} jar go in the tall glass. Where will the seeds end?" },
    { alt: [
      { doors: [[5, 6], [7, 8]], claims: ["1 17/24", "2 1/24", "12/14"], ask: "{5/6} + {7/8}. Drop every bird that cannot be right!" },
      { doors: [[4, 5], [9, 10]], claims: ["13/15", "1 7/10", "2 1/10"], ask: "{4/5} + {9/10}. Drop every bird that cannot be right!" },
      { doors: [[2, 3], [5, 6]], claims: ["3/2", "2", "1 1/2"], ask: "{2/3} + {5/6}. Drop every bird that cannot be right!" }
    ] }
  ],
  spares: [
    { tube: [[3, 4], [9, 10]], ask: "{3/4} jar and {9/10} jar go in the tall glass. Where will the seeds end?" },
    { tube: [[1, 4], [5, 6]], ask: "{1/4} jar and {5/6} jar go in the tall glass. Where will the seeds end?" },
    { jars: [[5, 6], [9, 10]], ask: "Gus says {5/6} and {9/10} make 2 full jars. Fill them and see!" },
    { jars: [[3, 4], [5, 8]], ask: "Gus says {3/4} and {5/8} make 2 full jars. Fill them and see!" },
    { doors: [[1, 2], [3, 4]], claims: ["5/4", "1 1/4", "2 1/4"], ask: "{1/2} + {3/4}. Drop every bird that cannot be right!" },
    { doors: [[4, 5], [1, 2]], claims: ["2 3/10", "1 3/10", "5/7"], ask: "{4/5} + {1/2}. Drop every bird that cannot be right!" }
  ],
}));
