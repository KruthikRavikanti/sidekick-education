// Anteater Open: One Part Further. Skill 3.NF.A.3-4. Same size parts: count how many. Same number of parts: look how fat they are.
// The known slip: the smaller number always wins, so 3/8 beats 5/8.
Sidekick.game(Sidekick.shell({
  shell: "anteateropen",
  title: "Anteater Open: One Part Further",
  emoji: "👅",
  premise: "Everybody keeps the tongue rolled up and shows only a number. Pull yours out just far enough!",
  outro: "When the parts are the same size, more parts reach further.",
  hint: "Same size parts? Then count them. More parts is a longer tongue.",
  tag: "smaller_top_is_bigger",
  rounds: [
    { pull: 8, rivals: [3], trap: 2 },
    { pull: 6, rivals: [4], under: true, trap: 5 },
    { cut: 2, rivals: [6], trap: 8, tag: "bigger_bottom_is_bigger", hint: "Fewer parts in the whole? Then each part is fatter." },
    { podium: ["3/8", "7/8", "4/8"], hint: "Same size parts. Who has the most of them?" },
    { alt: [
      { pull: 8, rivals: [6, 3], trap: 2 },
      { pull: 8, rivals: [2, 5], trap: 1 },
      { pull: 8, rivals: [5], under: true, trap: 6 }
    ] }
  ],
  spares: [
    { pull: 8, rivals: [4, 3], trap: 2 },
    { pull: 8, rivals: [5], trap: 4 },
    { podium: ["5/6", "2/6", "3/6"], hint: "Same size parts. Who has the most of them?" },
    { pull: 6, rivals: [2], trap: 1 },
    { pull: 8, rivals: [6], under: true, trap: 7 },
    { pull: 8, rivals: [3], under: true, trap: 4 },
    { cut: 3, rivals: [6], trap: 8, tag: "bigger_bottom_is_bigger" },
    { cut: 1, rivals: [4], trap: 6, tag: "bigger_bottom_is_bigger" },
    { pull: 8, rivals: [3, 2], trap: 1 },
    { pull: 6, rivals: [3, 2], trap: 1 }
  ],
}));
