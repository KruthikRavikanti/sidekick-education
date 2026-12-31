// Grandpa Rex's Teeth: A Box for Every Bite. Skill 4.NBT.B.5-3. Four partial products are four parts of one cob: 21 × 14 = 200 + 10 + 80 + 4.
// The mistake: ten times ten is thought to be ten, so 20 × 10 gives 20. Then the big square bites get bags for 10.
Sidekick.game(Sidekick.shell({
  shell: "rexteeth",
  title: "Grandpa Rex's Teeth: A Box for Every Bite",
  emoji: "🍿",
  premise: "The corn is cut into big, thin and tiny bites. Every bite pops, so every bite needs its box!",
  outro: "Tens times tens make hundreds. Four parts, four numbers, one cob.",
  hint: "Count one bite: how many kernels in a row, and how many rows?",
  tag: "ten_tens_make_ten",
  rounds: [
    { boxes: [22, 13], given: true, hint: "One big bite has 10 rows of 10 kernels. Count by tens!" },
    { boxes: [21, 14], hint: "Big squares hold 100, thin bites hold 10, tiny ones hold 1." },
    { boxes: [32, 12], hint: "30 × 10 is 3 big squares. Each has 100 kernels." },
    { boxes: [23, 45], given: true, hint: "20 × 40 is 8 big squares. How many kernels has one?" },
    { alt: [{ boxes: [31, 22] }, { boxes: [24, 21] }, { boxes: [13, 32] }] },
  ],
  spares: [
    { boxes: [23, 23], hint: "20 × 20 is 4 big squares. The thin bites are tens." },
    { boxes: [34, 26], given: true },
    { boxes: [31, 13], given: true },
    { boxes: [12, 23], given: true },
    { boxes: [14, 12] },
    { boxes: [13, 24] },
    { boxes: [33, 11] },
  ],
}));
