// Lighthouse: Walk the Arch. Skill 4.MD.C.6-1. Measure angles with a protractor.
// The known slip: reads the other scale, 120 for 60.
Sidekick.game(Sidekick.shell({
  shell: "lighthouse",
  title: "Lighthouse: Walk the Arch",
  emoji: "🌟",
  premise: "A brass protractor has two rows of numbers. Walk your friend along it and find the right one!",
  outro: "Start at 0 on the first ray. Then count to the other ray.",
  hints: ["Stand your friend where the white ray is. That end is 0.", "Is it narrower or wider than a square corner? Then you know which number fits."],
  tag: "reads_wrong_scale",
  rounds: [
    { kind: "walk", deg: 60, load: "🥞", ask: "The pancake boat calls: how wide does your light open?" },
    { kind: "walk", deg: 130, load: "🧦", ask: "The sock boat calls: how wide does your light open?" },
    { kind: "walk", deg: 45, left: true, load: "🍌", ask: "The banana boat calls: how wide does your light open?" },
    { kind: "walk", deg: 155, load: "🍕", ask: "The pizza boat calls: how wide does your light open?" },
    { alt: [{ kind: "walk", deg: 110, left: true, load: "🎂", ask: "The cake boat calls: how wide does your light open?" }, { kind: "walk", deg: 75, left: true, load: "🎂", ask: "The cake boat calls: how wide does your light open?" }, { kind: "walk", deg: 125, load: "🎂", ask: "The cake boat calls: how wide does your light open?" }] }
  ],
}));
