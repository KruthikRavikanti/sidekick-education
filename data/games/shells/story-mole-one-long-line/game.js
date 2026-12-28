// Story Mole: One Long Line. Skill 3.OA.D.8-2. Write one equation with a letter for a two-step story.
// The known slip: stopping after the first step, 4 x 6 = 24.
Sidekick.game(Sidekick.shell({
  shell: "storymole",
  title: "Story Mole: One Long Line",
  emoji: "📜",
  premise: "Two things happen in this story. Write both in one long line. A letter stands for the answer!",
  outro: "One line can hold a whole story. A letter stands for the number we want.",
  sky: "dusk",
  hint: "First make the equal groups. Then ask: what else happens?",
  tag: "writes_only_the_first_step",
  rounds: [
    { kind: "line", letter: "p", what: "pencils left", eq: ["4", "x", "6", "-", "5", "=", "p"], cards: [["✏️", "4 × 6", "4 packs of 6"], ["✏️", 5, "given away"], ["✏️", "p", "left"]],
      ask: "4 packs of 6 pencils. 5 are given away. How many are left?", no: "5 pencils are still at the door. The story goes on!" },
    { kind: "line", letter: "e", what: "eggs in all", eq: ["5", "x", "4", "+", "3", "=", "e"], cards: [["🥚", "5 × 4", "5 nests of 4"], ["🎩", 3, "in a hat", "#f7e6c8"], ["🥚", "e", "in all"]],
      ask: "5 nests with 4 eggs each, and 3 in a hat. How many eggs?", no: "3 eggs still sit in the hat. The story goes on!" },
    { kind: "line", letter: "m", what: "dollars left", eq: ["50", "-", "3", "x", "9", "=", "m"], cards: [["🪙", 50, "dollars"], ["📚", "3 × 9", "3 books, 9 each", "#f2b01e"], ["🪙", "m", "left"]],
      ask: "50 dollars! You buy 3 books for 9 dollars each. What is left?", no: "That is what the books cost. Where are the 50 dollars?" },
    { kind: "line", letter: "c", what: "cookies for each", eq: ["24", "/", "4", "+", "2", "=", "c"], cards: [["🍪", "24 ÷ 4", "24 on 4 plates"], ["🍪", 2, "more on each"], ["🍪", "c", "on one plate"]],
      ask: "Share 24 cookies on 4 plates. Then each plate gets 2 more.", no: "2 more cookies wait for each plate. The story goes on!" },
    { alt: [
      { kind: "line", letter: "s", what: "socks left", eq: ["7", "x", "3", "-", "6", "=", "s"], cards: [["🧦", "7 × 3", "7 bags of 3"], ["🦋", 6, "eaten", "#5a86d6"], ["🧦", "s", "left"]],
        ask: "7 bags of 3 socks. Moths eat 6 socks! How many are left?" },
      { kind: "line", letter: "b", what: "beads left", eq: ["40", "-", "4", "x", "8", "=", "b"], cards: [["🔴", 40, "beads"], ["🔴", "4 × 8", "4 strings of 8"], ["🔴", "b", "left"]],
        ask: "40 beads. Digby makes 4 strings of 8. How many are left?" },
      { kind: "line", letter: "t", what: "tulips in all", eq: ["6", "x", "5", "+", "9", "=", "t"], cards: [["🌷", "6 × 5", "6 rows of 5"], ["🪴", 9, "more in a pot", "#e2568a"], ["🌷", "t", "in all"]],
        ask: "6 rows of 5 tulips, and 9 more in a pot. How many in all?" }
    ] }
  ],
}));
