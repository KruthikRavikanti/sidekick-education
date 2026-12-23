// Sub Shop: Measure the Cut. Skill 2.MD.A.1-2.
// Measuring from where the thing starts, played by cutting subs to order on a ruler.
// Reading the number at the end without checking where the sub starts is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "deli",
  title: "Sub Shop: Measure the Cut",
  emoji: "🥪",
  premise: "It is the lunch rush at the sub shop. Cut every sub to just the length each customer asks for.",
  outro: "Measure from where the thing starts. The length is the spaces in between.",
  hint: "Check where the sub starts on the ruler. Count the inches from there.",
  tag: "reads_the_head_number",
  rounds: [
    { length: 4, from: 0, why: "That piece is 5 inches. Start at 0 and count 4 spaces." },
    { length: 5, from: 2 },
    { measure: true, length: 4, from: 3 },
    { length: 6, from: 1 },
    { alt: [{ length: 6, from: 2 }, { length: 4, from: 3 }, { length: 7, from: 1 }, { length: 4, from: 2 }] },
  ],
}));
