// Giant Cake, Mouse Cake: Play Fair. Skill 4.NF.A.2-3. Fractions can only be compared when the wholes are the same size.
// The known slip: comparing fractions of cakes that are not the same size.
Sidekick.game(Sidekick.shell({
  shell: "giantcake",
  room: "sage",
  title: "Giant Cake, Mouse Cake: Play Fair",
  emoji: "🐭",
  premise: "Half of a giant cake is not half of a mouse cake! Make it fair.",
  outro: "Same size cakes first. Then you can compare the fractions.",
  hint: "Are the cakes the same size? Fix that before you compare.",
  tag: "different_wholes",
  rounds: [
    { share: [1, 2], of: 2, by: 2, trap: 1 },
    { fair: [[1, 3], [1, 2]], size: 2, teach: 2, hint: "Pull the small cake until it fills the dotted line." },
    { share: [1, 4], of: 4, by: 4, trap: 1, hint: "How many little pieces reach as far as the giant piece?" },
    { fair: [[3, 4], [2, 3]], size: 3 },
    { alt: [{ share: [2, 3], of: 3, by: 2, trap: 2 }, { share: [1, 2], of: 4, by: 3, trap: 2 }, { share: [3, 4], of: 2, by: 4, trap: 3 }] }
  ],
}));
