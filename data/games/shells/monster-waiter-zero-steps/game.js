// Monster Waiter: Zero Steps. Skill 5.G.A.1-1. The axes, the origin and ordered pairs: (0, 4) is on the y-axis.
// The slip: the x is 0, so the point must be on the x-axis. (0, 4) lands on the water at 4.
Sidekick.game(Sidekick.shell({
  shell: "monsterwaiter",
  title: "Monster Waiter: Zero Steps",
  emoji: "🛎️",
  premise: "Nelly the lake monster brings dinner to a castle hotel. Swim across, stretch up, and mind the 0!",
  outro: "0 across means no steps across, so (0, 4) is on the y-axis. (4, 0) is on the x-axis.",
  hint: "First number: how far she swims. Second number: how far up. What does a 0 tell her?",
  tag: "zero_picks_the_wrong_axis",
  rounds: [
    { kind: "pull", orders: [[0, 4]] },
    { kind: "pull", orders: [[5, 0], [0, 3]] },
    { kind: "pull", orders: [[6, 2], [0, 5]] },
    { kind: "pull", orders: [[4, 0, "x-axis, 4 from 0"], [0, 0, "the origin"]] },
    { alt: [
      { kind: "pull", orders: [[0, 6], [7, 3], [2, 0]] },
      { kind: "pull", orders: [[6, 0], [8, 4], [0, 2]] },
      { kind: "pull", orders: [[0, 1], [3, 6], [3, 0]] }
    ] }
  ],
  spares: [
    { kind: "pull", orders: [[0, 5]] },
    { kind: "pull", orders: [[3, 0], [0, 6]] },
    { kind: "pull", orders: [[1, 0], [0, 4]] },
    { kind: "pull", orders: [[7, 5], [0, 2]] },
    { kind: "pull", orders: [[2, 6], [5, 0]] },
    { kind: "pull", orders: [[0, 2, "y-axis, 2 from 0"], [0, 0, "the origin"]] },
    { kind: "pull", orders: [[6, 0, "x-axis, 6 from 0"], [4, 5]] },
    { kind: "pull", orders: [[0, 3, "y-axis, 3 from 0"], [8, 1]] }
  ]
}));
