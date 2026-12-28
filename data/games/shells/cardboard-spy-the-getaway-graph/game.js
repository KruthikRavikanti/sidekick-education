// Cardboard Spy: The Getaway Graph. Skill 5.G.A.2-2. Every dot says when and where.
// The known slip: the numbers of a point mean nothing, or trade places.
Sidekick.game(Sidekick.shell({
  shell: "boxspy",
  title: "Cardboard Spy: The Getaway Graph",
  emoji: "⏰",
  premise: "Plan his run on a graph. Will he hide in time? Press Go and watch!",
  outro: "A dot tells two things: when, and how far.",
  hint: "Across is time. Up is how far he got.",
  tag: "cannot_say_what_a_point_means",
  night: "violet",
  rounds: [
    { kind: "plan", spots: [[2, 3], [5, 7]] },
    { kind: "read", spots: [[3, 2], [6, 8]] },
    { kind: "plan", spots: [[1, 4], [3, 4], [7, 6]] },
    { kind: "read", spots: [[2, 5], [4, 1], [8, 6]] },
    { alt: [
      { kind: "plan", spots: [[2, 7], [5, 7], [6, 1]] },
      { kind: "plan", spots: [[1, 3], [4, 8], [7, 2]] },
      { kind: "plan", spots: [[3, 0], [5, 6], [8, 4]] },
    ] },
  ],
}));
