// Ice Cream Truck: What a Scoop Means. Skill 3.MD.B.3-2.
// The known slip: ignores the key.
Sidekick.game(Sidekick.shell({
  shell: "icetruck",
  title: "Ice Cream Truck: What a Scoop Means",
  emoji: "🍨",
  time: "park",
  premise: "One scoop is not one kid! Check the key, then pack one cone for every kid in line.",
  outro: "Read the key first. Half a picture is half as many.",
  hint: "Look at the key first. Half a scoop is half as many.",
  tag: "ignores_the_key",
  rounds: [
    { graph: { lemon: 2, mint: 3.5, berry: 1 }, read: "mint", key: 10, trap: 4 },
    { graph: { cherry: 3, peach: 2.5, grape: 1 }, read: "peach", key: 4, trap: 3 },
    { graph: { mint: 2, cherry: 3.5, lemon: 0 }, build: "lemon", key: 10, n: 45, trap: 4, why: "4 scoops is only 40 kids. Half a scoop is 5 more." },
    { graph: { cocoa: 3, lemon: 2, berry: 4.5 }, read: "berry", key: 2, trap: 5 },
    { alt: [
      { graph: { grape: 2, mint: 3, cherry: 5.5 }, read: "cherry", key: 10, trap: 6 },
      { graph: { lemon: 3, berry: 2, peach: 3.5 }, read: "peach", key: 6, trap: 4 },
      { graph: { cocoa: 3, grape: 2, mint: 3.5 }, read: "mint", key: 20, trap: 4 },
    ] },
  ],
}));
