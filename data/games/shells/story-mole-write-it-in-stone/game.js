// Story Mole: Write It in Stone. Skill 2.OA.A.1-4. Write a number sentence with a ? for the unknown.
// The known slip: the ? in the wrong place, 45 + 27 = ? for 45 - ? = 27.
Sidekick.game(Sidekick.shell({
  shell: "storymole",
  title: "Story Mole: Write It in Stone",
  emoji: "🪨",
  premise: "Hang stones on the roots to write the story as one line. The ? stands for what nobody told us!",
  outro: "The ? goes where the story has its secret.",
  sky: "rose",
  hint: "Go from picture to picture. Hang the ? where the bag is.",
  tag: "unknown_in_the_wrong_place",
  rounds: [
    { kind: "write", eq: ["45", "-", "?", "=", "27"], slip: ["45", "+", "27", "=", "?"], cards: [["🍎", 45, "in the shop"], ["👜", "?", "sold"], ["🍎", 27, "left"]],
      ask: "A shop had 45 apples. It sold some. 27 are left.", no: "Your line makes 72 apples. The shop had only 45!" },
    { kind: "write", eq: ["38", "+", "15", "=", "?"], slip: ["15", "+", "?", "=", "38"], cards: [["🎴", 38, "Jo has #"], ["🎴", 15, "more"], ["🎴", "?", "Max has #"]],
      ask: "Jo has 38 cards. Max has 15 more than Jo.", no: "Your line makes Max have 23. But he has more than Jo!" },
    { kind: "write", eq: ["?", "-", "12", "=", "19"], slip: ["19", "-", "12", "=", "?"], cards: [["🐸", "?", "on a log"], ["🐸", 12, "jumped in"], ["🐸", 19, "still sit"]],
      ask: "Frogs sat on a log. 12 jumped in. 19 still sit there.", no: "Then there were 7 frogs. But 19 still sit there!" },
    { kind: "write", eq: ["24", "+", "?", "=", "60"], slip: ["24", "+", "60", "=", "?"], cards: [["🌰", 24, "in the nest"], ["🌰", "?", "more found"], ["🌰", 60, "now"]],
      ask: "Squirrel had 24 acorns. She found more. Now she has 60.", no: "Your line makes 84 acorns. She has only 60 now!" },
    { alt: [
      { kind: "write", eq: ["?", "+", "18", "=", "43"], slip: ["43", "+", "18", "=", "?"], cards: [["🐌", "?", "at the race"], ["🐌", 18, "came late"], ["🐌", 43, "now"]],
        ask: "Some snails were at the race. 18 came late. Now there are 43." },
      { kind: "write", eq: ["71", "-", "?", "=", "36"], slip: ["71", "+", "36", "=", "?"], cards: [["🍪", 71, "baked"], ["🍪", "?", "eaten"], ["🍪", 36, "left"]],
        ask: "Bear baked 71 cookies. His friends ate some. 36 are left." },
      { kind: "write", eq: ["?", "-", "25", "=", "40"], slip: ["40", "-", "25", "=", "?"], cards: [["🎈", "?", "at the party"], ["🎈", 25, "flew away"], ["🎈", 40, "left"]],
        ask: "A party had balloons. 25 flew away. 40 are left." }
    ] }
  ],
}));
