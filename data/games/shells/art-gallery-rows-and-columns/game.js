// Art Gallery: Rows and Columns. Skill 3.MD.C.7-1.
// One pull with a paint roller makes a block of squares: so many rows of so many.
// The area of a rectangle is its rows times its columns. Adding the two side lengths is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "gallery",
  title: "Art Gallery: Rows and Columns",
  emoji: "🖼️",
  premise: "You run an art gallery. Pull the paint roller and make what each visitor wants. They love it so much, they jump in!",
  outro: "A block of squares is rows times columns. Adding the two sides only counts along the edge.",
  hint: "How many rows? How many squares in each row? Multiply.",
  tag: "adds_the_sides",
  rounds: [
    { block: [3, 4], station: "canvas", cols: 6, rows: 5, ask: "My frame is 3 wide and 4 tall. Fill it with paint!", ans: 12, trap: 7, why: "3 and 4 added is 7. It is 4 rows of 3.", win: "Sold! 4 rows of 3 is 12 squares." },
    { block: [3, 5], station: "till", coins: [10, 5, 5, 1, 1, 1], ask: "3 wide and 5 tall. I pay 1¢ for every square!", ans: 15, trap: 8, why: "3 and 5 added is 8. It is 5 rows of 3.", win: "Sold! 5 rows of 3 is 15¢." },
    { block: [5, 2], station: "canvas", cols: 6, rows: 5, ask: "My frame is 5 wide and 2 tall. Fill it with paint!", ans: 10, trap: 7, why: "5 and 2 added is 7. It is 2 rows of 5.", win: "Sold! 2 rows of 5 is 10 squares." },
    { block: [6, 2], station: "till", coins: [10, 5, 1, 1, 1, 1], ask: "6 wide and 2 tall. I pay 1¢ for every square!", ans: 12, trap: 8, why: "6 and 2 added is 8. It is 2 rows of 6.", win: "Sold! 2 rows of 6 is 12¢." },
    { alt: [
      { block: [4, 4], station: "canvas", cols: 6, rows: 5, ask: "My frame is 4 wide and 4 tall. Fill it with paint!", ans: 16, trap: 8 },
      { block: [6, 3], station: "canvas", cols: 6, rows: 5, ask: "My frame is 6 wide and 3 tall. Fill it with paint!", ans: 18, trap: 9 },
      { block: [7, 3], station: "till", coins: [10, 10, 5, 1, 1, 1], ask: "7 wide and 3 tall. I pay 1¢ for every square!", ans: 21, trap: 10 } ] },
  ],
}));
