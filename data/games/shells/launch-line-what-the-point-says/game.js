// Launch Line: What the Point Says. Skill 7.RP.A.2-4. (1, r) is the price of one. (0, 0) is nothing for nothing.
// The known slip: reading (1, 2.5) as 1 dollar for 2.5 pounds.
Sidekick.game(Sidekick.shell({
  shell: "launchline",
  title: "Launch Line: What the Point Says",
  emoji: "🛰",
  premise: "Every glowing drone is a message. Read it, then act it out at the rooftop stand.",
  outro: "(1, r) tells you the unit rate: what ONE costs. (0, 0) means none costs nothing.",
  hint: "Across tells how many. Up tells how much.",
  tag: "point_read_backwards",
  rounds: [
    { point: [1, 2.5], trap: [2.5, 1], sx: 0.5, sy: 0.5, from: [2, 0], grid: [6, 10, 1, 5], axes: ["pounds", "dollars"], pre: ["", "$"], pic: "🥭", ask: "Mangoes! What does this drone say? Set the stand to match.", win: "1 pound costs $2.50. That is the unit rate." },
    { point: [0, 0], trap: [1, 0], k: 2.5, sx: 0.5, sy: 0.5, from: [2, 4], grid: [6, 10, 1, 5], axes: ["pounds", "dollars"], pre: ["", "$"], pic: "🥭", ask: "This drone sits on the pad. What does (0, 0) say?", win: "0 pounds cost 0 dollars. Buy nothing, pay nothing.", why: "The first 0 is pounds too. No mangoes on the scale." },
    { point: [1, 3], trap: [3, 1], hand: "sky", grid: [6, 18, 1, 3], axes: ["minutes", "blocks"], pic: "🛹", ask: "Fly to the point that tells how far you skate in 1 minute.", win: "(1, 3): 1 minute, 3 blocks. That is the unit rate.", why: "1 minute goes across, on the minutes line. Then go up to the laser." },
    { point: [1, 0.5], trap: [0.5, 1], sx: 0.5, sy: 0.5, from: [0, 0], grid: [6, 3, 1, 1], axes: ["stickers", "dollars"], pre: ["", "$"], pic: "🌟", ask: "What does this drone say about stickers?", win: "1 sticker costs $0.50. Under a dollar is fine." },
    { alt: [
      { point: [1, 4.5], trap: [4.5, 1], sx: 0.5, sy: 0.5, from: [2, 2], grid: [6, 27, 1, 9], axes: ["bobas", "dollars"], pre: ["", "$"], pic: "🧋", ask: "What does the glowing drone say? Set the stand." },
      { point: [1, 2], trap: [2, 1], hand: "sky", grid: [6, 12, 1, 2], axes: ["hours", "miles"], pic: "⏰", ask: "Fly to the point that shows the miles for just 1 hour." },
      { point: [1, 1.5], trap: [1.5, 1], sx: 0.5, sy: 0.5, from: [3, 3], grid: [6, 9, 1, 3], axes: ["tacos", "dollars"], pre: ["", "$"], pic: "🫔", ask: "What does the glowing drone say? Set the stand." },
    ] },
  ],
}));
