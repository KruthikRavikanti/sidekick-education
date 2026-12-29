// Parrot and the Crew: Ropes and Buckets. Skill 3.OA.A.3-3. Times and divide stories with feet and liters.
// The known slip: the word long or more picks the plan, so 9 ropes of 6 feet becomes 9 + 6 = 15.
Sidekick.game(Sidekick.shell({
  shell: "piratecrew",
  title: "Parrot and the Crew: Ropes and Buckets",
  emoji: "🪢",
  premise: "Ropes to join, barrels to fill, a bridge to build. How many? How far? Then watch it happen!",
  outro: "Same size pieces, again and again. That is × or ÷.",
  hint: "Picture one piece. Then another one just like it, right after.",
  tag: "operation_from_keyword",
  sea: "noon",
  rounds: [
    { rope: [4, 5], trap: 9 },
    { pour: [12, 4], trap: 8 },
    { plank: [15, 5], trap: 10 },
    { pour: [40, 8], trap: 6 },
    { alt: [{ rope: [9, 6], trap: 15 }, { rope: [7, 8], trap: 15 }, { rope: [6, 9], trap: 15 }, { plank: [14, 7], trap: 7 }] }
  ],
}));
