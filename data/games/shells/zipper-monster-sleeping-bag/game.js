// Zipper Monster: One Big Sleeping Bag. Skill 5.NF.A.1-3. Add mixed numbers with unlike denominators.
// The known slip: the parts make a new whole, and it gets lost.
Sidekick.game(Sidekick.shell({
  shell: "zippermonster",
  title: "Zipper Monster: One Big Sleeping Bag",
  emoji: "🧥",
  premise: "Two monsters share one sleeping bag, cap to cap. Order a zipper that is long enough for all their toes!",
  outro: "When the parts make more than a whole, that whole counts too.",
  hint: "Count the bodies first. Then put the two caps together: is that a whole?",
  tag: "loses_the_new_whole",
  place: "camp",
  rounds: [
    { kind: "bag", a: [2, 1, 2], b: [1, 2, 3], trap: [3, 1], ask: "Lump is 2 {1/2} long, Bump is 1 {2/3}. How long is the zipper?" },
    { kind: "bag", a: [1, 3, 4], b: [2, 1, 2], trap: [3, 1], ordered: true, ask: "Lump is 1 {3/4} long, Bump is 2 {1/2}. They ordered 3 {1/4}. Is that right?" },
    { kind: "bag", a: [2, 1, 3], b: [1, 1, 6], trap: [4, 3], tag: "adds_a_whole_that_is_not_there", ask: "Lump is 2 {1/3} long, Bump is 1 {1/6}. How long is the zipper?" },
    { kind: "bag", a: [1, 2, 3], b: [2, 2, 6], trap: [3, 0], ask: "Lump is 1 {2/3} long, Bump is 2 {2/6}. How long is the zipper?" },
    { alt: [
      { kind: "bag", a: [1, 5, 6], b: [2, 1, 2], trap: [3, 2], ask: "Lump is 1 {5/6} long, Bump is 2 {1/2}. How long is the zipper?" },
      { kind: "bag", a: [2, 1, 4], b: [1, 1, 2], trap: [4, 3], tag: "adds_a_whole_that_is_not_there", ask: "Lump is 2 {1/4} long, Bump is 1 {1/2}. How long is the zipper?" },
      { kind: "bag", a: [1, 4, 5], b: [1, 1, 2], trap: [2, 3], ask: "Lump is 1 {4/5} long, Bump is 1 {1/2}. How long is the zipper?" }
    ] }
  ],
  spares: [
    { kind: "bag", a: [2, 3, 4], b: [1, 2, 3], trap: [3, 5], ask: "Lump is 2 {3/4} long, Bump is 1 {2/3}. How long is the zipper?" },
    { kind: "bag", a: [2, 1, 3], b: [1, 1, 2], trap: [4, 5], tag: "adds_a_whole_that_is_not_there", ordered: true, ask: "Lump is 2 {1/3} long, Bump is 1 {1/2}. They ordered 4 {5/6}. Is that right?" },
    { kind: "bag", a: [1, 3, 5], b: [1, 1, 2], trap: [2, 1], ordered: "right", ask: "Lump is 1 {3/5} long, Bump is 1 {1/2}. They ordered 3 {1/10}. Is that right?" },
    { kind: "bag", a: [1, 1, 2], b: [1, 5, 6], trap: [2, 2], ask: "Lump is 1 {1/2} long, Bump is 1 {5/6}. How long is the zipper?" },
    { kind: "bag", a: [2, 1, 2], b: [1, 5, 8], trap: [3, 1], ask: "Lump is 2 {1/2} long, Bump is 1 {5/8}. How long is the zipper?" },
    { kind: "bag", a: [1, 1, 4], b: [2, 1, 2], trap: [4, 3], tag: "adds_a_whole_that_is_not_there", ask: "Lump is 1 {1/4} long, Bump is 2 {1/2}. How long is the zipper?" },
    { kind: "bag", a: [1, 1, 2], b: [1, 2, 5], trap: [3, 9], tag: "adds_a_whole_that_is_not_there", ask: "Lump is 1 {1/2} long, Bump is 1 {2/5}. How long is the zipper?" }
  ],
}));
