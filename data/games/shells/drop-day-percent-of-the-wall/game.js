// Drop Day: Percent of the Wall. Skill 6.RP.A.3-4. A percent is a rate per 100.
// The known slip: 30% of 50 is 30.
Sidekick.game(Sidekick.shell({
  shell: "pricecut",
  title: "Drop Day: Percent of the Wall",
  emoji: "📦",
  premise: "The stock wall needs its limited boxes marked. Spray the right share before the doors open.",
  outro: "A percent is so many out of every 100. Find 10% first, then build.",
  hint: "Ten rows make the whole wall. So one row is 10%.",
  tag: "percent_as_count",
  rounds: [
    { wall: 50, of: 30, trap: 30, win: "15 boxes. A full 100 would need 30, and this is half a wall." },
    { wall: 80, of: 25, trap: 25, win: "20 boxes. Two rows of 8, and half a row more." },
    { wall: 200, of: 12, trap: 12, ask: "Two full walls! 12% of these 200 boxes are limited. Spray them!", win: "24 boxes. 12 out of every 100, and there are two hundreds.", why: "12 out of EVERY 100. There are two walls of 100 here." },
    { wall: 60, of: 5, trap: 5, win: "3 boxes. One row is 10%, so 5% is half a row." },
    { alt: [{ wall: 40, of: 35, trap: 35 }, { wall: 80, of: 15, trap: 15 }, { wall: 60, of: 45, trap: 45 }] },
  ],
}));
