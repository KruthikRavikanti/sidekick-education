// Cape Shop: Beat the Goose. Skill 3.MD.D.8-3. Rectangles with the same perimeter can have different areas, and the other way round.
// The known slip: same perimeter means same area.
Sidekick.game(Sidekick.shell({
  shell: "capeshop",
  title: "Cape Shop: Beat the Goose",
  emoji: "🪿",
  premise: "Baron Goose jumps too! Same gold trim, but who has more cloth? More cloth floats longer.",
  outro: "The same trim can hold a little cloth or a lot. Fat capes float best.",
  hint: "Pull the corner. Watch the squares and the trim.",
  tag: "same_perimeter_same_area",
  sky: "lilac",
  rounds: [
    { race: 16, goose: [1, 7], trap: [7, 1], ask: "Same trim as the goose: 16. Get more cloth and float longer!", hint: "Long and thin holds few squares. Make it fatter.", win: "His trim is 16 and yours is 16. But you have more squares!" },
    { race: 12, goose: [2, 4], trap: [4, 2], ask: "He got better! Trim 12 for both of you. Beat his 8 squares!", hint: "Which cape with trim 12 is most like a square?", win: "3 × 3 = 9 squares, with the same 12 of trim." },
    { thrift: 12, goose: [2, 6], trap: [6, 2], ask: "New dare! Use 12 squares, just like him. But use less gold!", hint: "12 squares can be 2 × 6 or 3 × 4. Which has less edge?", win: "Both have 12 squares. His edge is 16, and yours is only 14." },
    { race: 20, goose: [4, 6], trap: [6, 4], ask: "The goose is good now. Same trim, 20. Can you beat 24 squares?", hint: "Only one cape beats him. Look for the square.", win: "5 × 5 = 25 squares. One more than the goose!" },
    { alt: [
      { race: 18, goose: [3, 6], trap: [6, 3], ask: "The final jump! Trim 18 for both. Beat his 18 squares!" },
      { race: 16, goose: [3, 5], trap: [5, 3], ask: "The final jump! Trim 16 for both. Beat his 15 squares!" },
      { race: 22, goose: [4, 7], trap: [7, 4], ask: "The final jump! Trim 22 for both. Beat his 28 squares!" },
    ] },
  ],
}));
