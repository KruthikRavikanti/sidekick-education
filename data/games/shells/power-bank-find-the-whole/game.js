// Power Bank: Find the Whole. Skill 6.RP.A.3-5. The part is a slice. Stretch the whole until the slice is the right percent.
// The known slip: finding 30% of the part.
Sidekick.game(Sidekick.shell({
  shell: "powerbank",
  title: "Power Bank: Find the Whole",
  emoji: "🔋",
  premise: "You know how much charge is in there and what percent that is. Build the battery it came from.",
  outro: "If you know a part and its percent, the whole is part ÷ percent.",
  hint: "How much is in ONE of the ten cells? Then fill all ten.",
  tag: "percent_of_the_part",
  rounds: [
    { part: 10, is: 20, what: "songs", max: 64, trap: 2 },
    { part: 12, is: 25, what: "songs", max: 64, trap: 3, win: "12 is 25% of 48. Four parts of 12 fill the battery." },
    { part: 40, is: 80, what: "photos", max: 80, trap: 32, win: "40 is 80% of 50. One cell holds 5 photos." },
    { part: 15, is: 5, what: "miles", max: 400, step: 5, big: 50, trap: 5, ask: "15 miles is only 5% of a full charge. How far does a full battery go?", why: "5% is a tiny slice. A full charge is twenty slices of 15.", win: "15 is 5% of 300. Twenty slices of 15." },
    { alt: [{ part: 15, is: 30, what: "songs", max: 64, trap: 5 }, { part: 27, is: 45, what: "photos", max: 80, trap: 12 }, { part: 30, is: 75, what: "songs", max: 64, trap: 23 }] },
  ],
}));
