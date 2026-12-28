// Story Mole: Rooms for Everyone. Skill 3.OA.A.3-4. Draw a times or share story and write its equation with a ?.
// The known slip: the picture is drawn but the line says 42 - 6.
Sidekick.game(Sidekick.shell({
  shell: "storymole",
  title: "Story Mole: Rooms for Everyone",
  emoji: "🚪",
  premise: "Dig equal rooms and fill them from the cart. Then write the line that tells it.",
  outro: "Equal rooms are times. Sharing into equal rooms is ÷.",
  sky: "noon",
  hint: "Dig the rooms first. Then ask: do we make equal rooms or fill them?",
  tag: "draws_but_writes_minus",
  rounds: [
    { kind: "rooms", op: "share", a: 42, b: 6, who: "players", cards: [["🎴", 42, "cards"], ["🐸", 6, "players"], ["🎴", "?", "for each one"]],
      ask: "42 cards are dealt fairly to 6 players. How many each?" },
    { kind: "rooms", op: "times", a: 8, b: 5, cards: [["📦", 8, "boxes", "#c98a4f"], ["🖍️", 5, "in each box"], ["🖍️", "?", "in all"]],
      ask: "8 boxes with 5 crayons in each. How many crayons?" },
    { kind: "rooms", op: "packs", a: 36, b: 4, cards: [["🥕", 36, "carrots"], ["🥕", 4, "in each bag"], ["👜", "?", "bags"]],
      ask: "36 carrots. 4 go in each bag. How many bags?" },
    { kind: "rooms", op: "share", a: 27, b: 3, who: "nests", cards: [["🥚", 27, "eggs"], ["🪺", 3, "nests"], ["🥚", "?", "in each nest"]],
      ask: "27 eggs go into 3 nests, all the same. How many each?" },
    { alt: [
      { kind: "rooms", op: "share", a: 56, b: 7, who: "ants", cards: [["🍪", 56, "crumbs"], ["🐜", 7, "ants"], ["🍪", "?", "for each ant"]],
        ask: "7 ants share 56 crumbs fairly. How many each?" },
      { kind: "rooms", op: "times", a: 9, b: 6, cards: [["🌷", 9, "rows"], ["🌷", 6, "in each row"], ["🌷", "?", "in all"]],
        ask: "9 rows with 6 tulips in each. How many tulips?" },
      { kind: "rooms", op: "packs", a: 45, b: 9, cards: [["🪙", 45, "coins"], ["🪙", 9, "in each sock"], ["🧦", "?", "socks"]],
        ask: "Digby hides 45 coins, 9 in each sock. How many socks?" }
    ] }
  ],
}));
