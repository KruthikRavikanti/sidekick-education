// Penthouse Truce: Both Towers. Skill 8.EE.C.7-2. 5x − 3 = 2x + 12: take 2x off both towers, put 3 under both, 3x = 15, x = 5.
// The slip: 2x comes off one tower only, so 5x = 15 and x = 3, and then the towers are 12 m and 18 m.
Sidekick.game(Sidekick.shell({
  shell: "penthouse",
  title: "Penthouse Truce: Both Towers",
  emoji: "🍲",
  premise: "Two landlords, one dinner table across both roofs. Change the towers, and keep the soup level.",
  outro: "Whatever you take off one side, take off the other side too. Then equal stays equal.",
  hint: "What did you just do to this tower? Do it to the other one as well.",
  tag: "x_off_one_side_only",
  rounds: [
    { kind: "level", eq: "4x + 2 = x + 14" },
    { kind: "level", eq: "5x − 3 = 2x + 12" },
    { kind: "level", eq: "x + 14 = 3x + 2" },
    { kind: "level", eq: "16 − x = x + 2" },
    { alt: [
      { kind: "level", eq: "6x − 4 = 2x + 8" },
      { kind: "level", eq: "4x + 3 = 2x + 19" },
      { kind: "level", eq: "3x + 17 = 5x − 3" }
    ] }
  ],
  spares: [
    { kind: "level", eq: "5x + 1 = 3x + 11" },
    { kind: "level", eq: "4x + 1 = 3x + 9" },
    { kind: "level", eq: "4x − 5 = 2x + 3" },
    { kind: "level", eq: "6x − 1 = 4x + 11" },
    { kind: "level", eq: "x + 13 = 4x + 1" },
    { kind: "level", eq: "2x + 18 = 4x + 2" },
    { kind: "level", eq: "13 − x = 3x + 1" },
    { kind: "level", eq: "20 − x = 2x + 2" }
  ]
}));
