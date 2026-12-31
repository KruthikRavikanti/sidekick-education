// The Great Soup Race: Left and Right. Skill 2.OA.C.3-2. An even number is two equal parts: 14 = 7 + 7.
// The slip: "two equal numbers" are taken as the number itself two times, 14 + 14. (In "call": 8 + 8 makes 8.)
Sidekick.game(Sidekick.shell({
  shell: "souprace", soup: "beet",
  title: "The Great Soup Race: Left and Right",
  emoji: "🥄",
  premise: "Every rower needs a spoon, as many left as right. A free spoon goes to an onion, and onions cry!",
  outro: "The two equal parts together make the number. So each part is half of it.",
  hint: "Both sides together are the whole crew.",
  tag: "writes_the_number_twice",
  rounds: [
    { kind: "deal", n: 10 },
    { kind: "sides", n: 14 },
    { kind: "call", each: 8 },
    { kind: "join", from: 12, n: 18 },
    { alt: [
      { kind: "sides", n: 20 },
      { kind: "sides", n: 12 },
      { kind: "sides", n: 6 }
    ] }
  ],
  spares: [
    { kind: "deal", n: 8 },
    { kind: "deal", n: 12 },
    { kind: "sides", n: 16 },
    { kind: "sides", n: 8 },
    { kind: "call", each: 6 },
    { kind: "call", each: 9 },
    { kind: "join", from: 6, n: 10 },
    { kind: "join", from: 10, n: 16 }
  ]
}));
