// Clinic: Equal Groups. Skill 3.OA.A.3-1.
// The same kind of problems as the template game "Set the Tables", played through the clinic shell.
// Equal-groups problems. Adding the two numbers in the story is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "clinic",
  title: "Clinic: Equal Groups",
  emoji: "🩺",
  premise: "The waiting room is full. Count out or weigh the right amount for each patient.",
  outro: "Equal groups are multiplied, not added.",
  hint: "How many groups? How many in each? Multiply.",
  tag: "adds_the_two_numbers",
  rounds: [
    { groups: [4, 2, "day"], station: "tray", stock: 10, ask: "This patient gets 2 {items} a day for 4 days. Put them all in the tray.", ans: 8, trap: 6, why: "That is 2 and 4 added. It is 4 groups of 2.", win: "All better! 4 groups of 2 is 8." },
    { groups: [3, 4, "bag"], station: "scale", weights: [4, 4, 4, 3, 7], unit: " kg", ask: "This patient weighs the same as 3 bags of 4 kg. Put that much on the scale.", ans: 12, trap: 7, why: "That is 3 and 4 added. It is 3 bags, each 4 kg.", win: "All better! 3 groups of 4 is 12 kg." },
    { groups: [3, 3, "visit"], station: "tray", stock: 10, ask: "This patient gets 3 {items} at each of 3 visits. Put them all in the tray.", ans: 9, trap: 6, why: "That is 3 and 3 added. It is 3 groups of 3.", win: "All better! 3 groups of 3 is 9." },
    { groups: [2, 5, "box"], station: "scale", weights: [5, 5, 2, 5, 7, 3], unit: " kg", ask: "This patient weighs the same as 2 boxes of 5 kg. Put that much on the scale.", ans: 10, trap: 7, why: "That is 2 and 5 added. It is 2 boxes, each 5 kg.", win: "All better! 2 groups of 5 is 10 kg." },
    { alt: [
      { groups: [5, 2, "day"], station: "tray", stock: 10, ask: "This patient gets 2 {items} a day for 5 days. Put them all in the tray.", ans: 10, trap: 7 },
      { groups: [3, 6, "bag"], station: "scale", weights: [6, 6, 6, 9, 3, 2], unit: " kg", ask: "This patient weighs the same as 3 bags of 6 kg. Put that much on the scale.", ans: 18, trap: 9 },
      { groups: [2, 4, "visit"], station: "tray", stock: 10, ask: "This patient gets 4 {items} at each of 2 visits. Put them all in the tray.", ans: 8, trap: 6 } ] },
  ],
}));
