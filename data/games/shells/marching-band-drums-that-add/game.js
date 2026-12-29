// Marching Band: Drums That Add. Skill 2.OA.C.4-2.
// The known slip: adds rows and columns.
Sidekick.game(Sidekick.shell({
  shell: "marchingband",
  title: "Marching Band: Drums That Add",
  emoji: "🥁",
  time: "dawn",
  premise: "The band is fast asleep. One drum wakes one row. Hang the right drums and march!",
  outro: "3 rows of 4 is 4 + 4 + 4. One number for each row.",
  hint: "One drum for each row. The drum says how many are in the row.",
  tag: "adds_rows_and_columns",
  rounds: [
    { drums: [3, 4], trap: [3, 4] },
    { drums: [2, 5], trap: [2, 5] },
    { drums: [4, 3], trap: [4, 3] },
    { drums: [4, 4], trap: [4, 4], why: "Two drums wake two rows. There are 4 rows." },
    { alt: [{ drums: [5, 2], trap: [5, 2] }, { drums: [3, 5], trap: [3, 5] }, { drums: [5, 4], trap: [5, 4] }] },
  ],
}));
