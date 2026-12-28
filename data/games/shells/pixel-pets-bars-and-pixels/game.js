// Pixel Pets: Bars and Pixels. Skill 4.NF.C.5-2. 3/10 + 4/100 is 3 bars and 4 pixels: 34/100.
// The known slip: adding 3 and 4 as if they were the same size (7/100 or 7/110).
Sidekick.game(Sidekick.shell({
  shell: "pixelpets", sky: "day",
  title: "Pixel Pets: Bars and Pixels",
  emoji: "👾",
  premise: "Drop bars and pixels on the screen to build a pet. Ten pixels click into one bar!",
  outro: "Turn tenths into hundredths first. Then you can add them.",
  hint: "Tenths are tall bars. Hundredths are little pixels. Drop each kind.",
  tag: "adds_tenths_and_hundredths_alike",
  rounds: [
    { add: [3, 4], trap: 7 },
    { add: [5, 25], trap: 30, hint: "25 pixels make 2 bars and 5 more pixels." },
    { add: [2, 30], trap: 32, hint: "30 pixels click into 3 bars." },
    { add: [6, 9], trap: 15 },
    { alt: [{ add: [4, 17], trap: 21 }, { add: [1, 36], trap: 37 }, { add: [7, 12], trap: 19 }] },
  ],
}));
