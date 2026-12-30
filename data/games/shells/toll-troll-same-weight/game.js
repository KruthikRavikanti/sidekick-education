// Toll Troll: Same Weight. Skill 4.NF.C.5-1. Tenths and hundredths: 3 silvers weigh as much as 30 coppers.
// The known slip: 30 is more than 3, so 30 hundredths must be more than 3 tenths. That child pays 3 coppers for 3 silvers.
Sidekick.game(Sidekick.shell({
  shell: "tolltroll",
  title: "Toll Troll: Same Weight",
  emoji: "🧌",
  premise: "The bridge lies on a troll's head. Fill the baskets so both sides weigh the same, and everybody gets over.",
  outro: "Ten hundredths make one tenth. So {3/10} and {30/100} are the same amount.",
  hint: "Look at one silver. How many coppers are as big as that?",
  tag: "thirty_is_more_than_three",
  rounds: [
    { kind: "pour", tenths: 3, trap: 3, who: "🐐" },
    { kind: "pour", coppers: 20, trap: 20, who: "🦆" },
    { kind: "pour", tenths: 8, trap: 8, who: "🐑" },
    { kind: "pour", tenths: 6, start: 40, trap: 6, who: "🐸" },
    { alt: [
      { kind: "pour", tenths: 5, start: 30, trap: 5, who: "🐷" },
      { kind: "pour", tenths: 9, start: 60, trap: 9, who: "🐷" },
      { kind: "pour", tenths: 7, start: 50, trap: 7, who: "🐷" }
    ] }
  ],
  spares: [
    { kind: "pour", tenths: 4, trap: 4, who: "🐢" },
    { kind: "pour", tenths: 1, trap: 1, who: "🐰" },
    { kind: "pour", coppers: 50, trap: 50, who: "🐭" },
    { kind: "pour", coppers: 10, trap: 10, who: "🐻" },
    { kind: "pour", tenths: 2, start: 70, trap: 2, who: "🐢" },
    { kind: "pour", tenths: 4, start: 90, trap: 4, who: "🐰" }
  ]
}));
