// Art Gallery: Rows and Columns. Skill 3.MD.C.7-1.
// The same idea as the example game "Choco Factory", played through the gallery shell.
// The area of a rectangle is its rows times its columns. Adding the two side lengths is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "gallery",
  title: "Art Gallery: Rows and Columns",
  emoji: "🖼️",
  premise: "You run an art gallery. Paint what each visitor asks for. Get it right and the painting is sold.",
  outro: "A block of squares is rows times columns. Adding the two sides only counts along the edge.",
  hint: "How many rows? How many squares in each row? Multiply.",
  tag: "adds_the_sides",
  rounds: [
    { say: "A block 3 wide and 4 tall is 4 rows of 3. Paint it row by row and watch the count go 3, 6, 9, 12.", block: [3, 4], station: "canvas", cols: 6, rows: 5, ask: "I would like a block 3 squares wide and 4 squares tall. Paint every square in it.", ans: 12, trap: 7, why: "3 and 4 added is 7. It is 4 rows of 3.", win: "Sold! 4 rows of 3 is 12 squares." },
    { say: "5 rows of 3. Count by 3s five times to find the price.", block: [3, 5], station: "till", coins: [10, 5, 5, 1, 1, 1], ask: "This one is 3 squares wide and 5 tall. I pay 1¢ a square. Put the price on the counter.", ans: 15, trap: 8, why: "3 and 5 added is 8. It is 5 rows of 3.", win: "Sold! 5 rows of 3 is 15¢." },
    { block: [5, 2], station: "canvas", cols: 6, rows: 5, ask: "I would like a block 5 squares wide and 2 squares tall. Paint every square in it.", ans: 10, trap: 7, why: "5 and 2 added is 7. It is 2 rows of 5.", win: "Sold! 2 rows of 5 is 10 squares." },
    { block: [6, 2], station: "till", coins: [10, 5, 1, 1, 1, 1], ask: "This one is 6 squares wide and 2 tall. I pay 1¢ a square. Put the price on the counter.", ans: 12, trap: 8, why: "6 and 2 added is 8. It is 2 rows of 6.", win: "Sold! 2 rows of 6 is 12¢." },
    { alt: [
      { block: [4, 4], station: "canvas", cols: 6, rows: 5, ask: "I would like a block 4 squares wide and 4 squares tall. Paint every square in it.", ans: 16, trap: 8 },
      { block: [6, 3], station: "canvas", cols: 6, rows: 5, ask: "I would like a block 6 squares wide and 3 squares tall. Paint every square in it.", ans: 18, trap: 9 },
      { block: [7, 3], station: "till", coins: [10, 10, 5, 1, 1, 1], ask: "This one is 7 squares wide and 3 tall. I pay 1¢ a square. Put the price on the counter.", ans: 21, trap: 10 } ] },
  ],
}));
