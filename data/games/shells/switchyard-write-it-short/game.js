// Switchyard: Write It Short. Skill 7.EE.B.4-3. Solve the inequality; the short rule has the same solutions.
// The known slip: not flipping the sign when dividing by a negative.
Sidekick.game(Sidekick.shell({
  shell: "switchyard",
  title: "Switchyard: Write It Short",
  emoji: "✂",
  premise: "The old switch sign is far too long. Write a short one that sends every train the same way.",
  outro: "Undo the plus or minus, then divide. Dividing by a negative turns the sign around.",
  hint: "Undo the plus or minus first. Then divide by the number in front of x.",
  tag: "no_flip_for_negative",
  rounds: [
    { trains: [2, 5, 6, 9], old: [5, -4, "≤", 21], signs: ["≤", "≥"], nums: [5, 17, 25], ans: ["≤", 5], trap: ["≥", 5], win: "5x is at most 25, so x is at most 5. Train 5 gets in too.", why: "Add 4, then divide by 5. Dividing by a positive keeps the sign." },
    { trains: [-7, -5, -4, 0, 2], old: [-2, 3, ">", 11], signs: ["<", ">"], nums: [-4, 4, -7], ans: ["<", -4], trap: [">", -4], win: "−2x > 8, so x < −4. Dividing by −2 turned the sign around." },
    { trains: [-5, -3, -2, 1], old: [3, 6, "<", 0], signs: ["<", ">"], nums: [-2, 2, 6], ans: ["<", -2], trap: ["<", 2], win: "3x < −6, so x < −2. The number is negative, but 3 is not, so no flip.", why: "3x < −6. Divide by 3 and keep the minus on the 2." },
    { trains: [-6, -3, -2, 4], old: [-1, 2, "≥", 5], signs: ["≤", "≥"], nums: [-3, 3, 7], ans: ["≤", -3], trap: ["≥", -3], win: "−x ≥ 3 means x ≤ −3. Even a plain minus sign flips it." },
    { alt: [
      { trains: [-1, 2, -6, -3], old: [-3, -1, "<", 8], signs: ["<", ">"], nums: [-3, 3, -9], ans: [">", -3], trap: ["<", -3] },
      { trains: [3, -5, -1, -2], old: [-4, 2, "≥", 10], signs: ["≤", "≥"], nums: [-2, 2, -3], ans: ["≤", -2], trap: ["≥", -2] },
      { trains: [4, -1, 2, 0], old: [-5, 10, ">", 0], signs: ["<", ">"], nums: [-2, 2, 5], ans: ["<", 2], trap: [">", 2] },
    ] },
  ],
}));
