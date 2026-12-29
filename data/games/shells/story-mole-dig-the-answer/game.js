// Story Mole: Dig the Answer. Skill 2.OA.A.1-1. One-step stories with the unknown in every place.
// The known slip: adding whenever the word more shows up.
Sidekick.game(Sidekick.shell({
  shell: "storymole",
  title: "Story Mole: Dig the Answer",
  emoji: "⛏️",
  premise: "Digby the mole digs stories! Find the tunnel that is missing and dig until the ends meet.",
  outro: "The missing number is a part, or it is all of them. The story tells you which.",
  hint: "Is the ? a part of the big number, or is it both together?",
  tag: "adds_when_it_says_more",
  rounds: [
    { kind: "dig", a: 45, b: 27, op: "rest", cards: [["🍎", 45, "in the shop"], ["👜", "?", "sold"], ["🍎", 27, "left"]],
      ask: "45 apples. Some were sold. 27 are left. How many sold?", no: "72 sold? The shop only had 45 apples!" },
    { kind: "dig", a: 38, b: 15, op: "all", cards: [["🎴", 38, "Jo has #"], ["🎴", 15, "more"], ["🎴", "?", "Max has #"]],
      ask: "Jo has 38 cards. Max has 15 more than Jo. How many?", no: "Max has more than Jo. 23 is less than 38!" },
    { kind: "dig", a: 16, b: 25, op: "all", dark: true, line: "41 − 16 = 25", cards: [["🐦", "?", "on a fence"], ["🐦", 16, "flew off"], ["🐦", 25, "still sit"]],
      ask: "Birds sat on a fence. 16 flew off, 25 stay. How many before?", no: "Only 9 birds before? But 25 still sit there!" },
    { kind: "dig", a: 53, b: 15, op: "rest", line: "38 + 15 = 53", cards: [["🎴", 53, "Max has #"], ["🎴", 15, "more than Jo"], ["🎴", "?", "Jo has #"]],
      ask: "Max has 53 cards. That is 15 more than Jo. How many does Jo have?", no: "Max has more, so Jo has less than 53!" },
    { alt: [
      { kind: "dig", a: 34, b: 61, op: "rest", dark: true, line: "34 + 27 = 61", cards: [["🐜", 34, "ants came"], ["🐜", "?", "more came"], ["🐜", 61, "now"]],
        ask: "34 ants came to the picnic. More came. Now 61! How many more?", no: "95 more? There are only 61 ants now!" },
      { kind: "dig", a: 26, b: 17, op: "all", dark: true, cards: [["🧦", 26, "Snail has #"], ["🧦", 17, "fewer than Slug"], ["🧦", "?", "Slug has #"]],
        ask: "Snail has 26 socks. That is 17 fewer than Slug. How many does Slug have?", no: "Snail has fewer, so Slug has more than 26!" },
      { kind: "dig", a: 58, b: 33, op: "rest", dark: true, cards: [["🪱", 58, "worms dance"], ["🪱", "?", "go to bed"], ["🪱", 33, "still dance"]],
        ask: "58 worms dance. Some go to bed. 33 still dance. How many in bed?", no: "91 in bed? There were only 58 worms!" }
    ] }
  ],
}));
