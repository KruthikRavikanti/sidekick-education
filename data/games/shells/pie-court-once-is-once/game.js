// Pie Court: Once Is Once. Skill 8.F.B.4-2. Write a linear function from a description.
// The slip: giving the one-time amount again for every x, so 5 pies and 3 for each friend becomes y = 8x.
Sidekick.game(Sidekick.shell({
  shell: "piecourt",
  title: "Pie Court: Once Is Once",
  emoji: "🥧",
  premise: "Tiny crimes get custard pies here. Load the pie wheel so every story gets its rule.",
  outro: "What comes once stands alone. What comes again for every x goes with the x.",
  hint: "Which number happens one time only? Which one comes back every time?",
  tag: "one_time_amount_every_time",
  rounds: [
    { kind: "wheel", who: "gary", b: 5, m: 3, x: ["friend", "friends"], ask: "Gary spoiled a movie. 5 pies right away, then 3 for every friend he told." },
    { kind: "wheel", who: "dana", b: 6, m: 2, x: ["reply", "replies"], ask: "Dana hit Reply All. 2 pies for every reply, and 6 just for hitting Send." },
    { kind: "wheel", who: "moe", b: 9, m: -2, x: ["sorry", "sorries"], ask: "Moe walks in with 9 pies on him. Every sorry wipes off 2.", hint: "Does a sorry put pies on Moe, or take them off?" },
    { kind: "wheel", who: "lou", thing: "coin", b: 4, m: 3, x: ["hour", "hours"], ask: "Lou fixes the pie pipes. $4 to show up, then $6 for every 2 hours.", hint: "The wheel turns once for each hour. How much is one hour?", end: "Paid in full, and in the face." },
    { alt: [
      { kind: "wheel", who: "lou", thing: "coin", by: 10, b: 5, m: 2, x: ["hour", "hours"], ask: "Lou rents out his pie van. $50 for the key, and $20 for every hour." },
      { kind: "wheel", who: "ida", b: 10, m: -3, x: ["cookie", "cookies"], ask: "Ida ate the last cookie. She has 10 pies on her. Every cookie she bakes wipes off 3." },
      { kind: "wheel", who: "ida", b: 2, m: 4, x: ["minute", "minutes"], ask: "Ida walks slowly in a narrow hall. 4 pies a minute, plus 2 for humming." }] }
  ],
  spares: [
    { kind: "wheel", who: "bea", b: 3, m: 4, x: ["minute", "minutes"], ask: "Bea parked across two spots. 3 pies for that, and 4 more for every minute." },
    { kind: "wheel", who: "moe", b: 8, m: 1, x: ["page", "pages"], ask: "Moe read out loud in the library. 8 pies at once, then 1 for every page." },
    { kind: "wheel", who: "lou", thing: "coin", b: 1, m: 5, x: ["hour", "hours"], ask: "Lou takes $5 for every hour, and $1 for the bus ride." },
    { kind: "wheel", who: "gary", b: 6, m: 3, x: ["person", "people"], ask: "Gary jumped the line. 6 pies for that, then 9 for every 3 people he passed.", hint: "The wheel turns once for each person. How many pies is one person?" },
    { kind: "wheel", who: "bea", b: 12, m: -3, x: ["song", "songs"], ask: "Bea sits down with 12 pies on her. Every song in tune takes off 3.", hint: "Does a song put pies on Bea, or take them off?" },
    { kind: "wheel", who: "dana", b: 8, m: -1, x: ["door", "doors"], ask: "For every door Dana holds open, 1 pie comes off. She came with 8.", hint: "Does a door put pies on Dana, or take them off?" }
  ],
}));
