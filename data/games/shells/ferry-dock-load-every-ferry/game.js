// Ferry Dock: Load Every Ferry. Skill 4.NBT.B.6-1. Share hundreds, tens and ones; an empty place needs its 0.
// The known slip: losing a place, 1,836 ÷ 6 = 36.
Sidekick.game(Sidekick.shell({
  shell: "ferrydock", sky: "morning",
  title: "Ferry Dock: Load Every Ferry",
  emoji: "⛴️",
  premise: "Share the cars so every ferry gets the same. Trucks of 100 first, then buses, then cars!",
  outro: "Share the hundreds, then the tens, then the ones. An empty place needs a 0.",
  hint: "Start with the trucks of 100. When there are too few, unload one.",
  tag: "drops_a_place_in_the_quotient",
  rounds: [
    { cars: 484, share: 4, trap: 12 },
    { cars: 972, share: 4, trap: 24, hint: "One truck is left over. Unload it into 10 buses." },
    { cars: 1836, share: 6, trap: 36, hint: "3 buses cannot fill 6 ferries. Unload them. The tens place stays 0." },
    { cars: 535, share: 5, trap: 17, hint: "3 buses are too few for 5 ferries. What goes in the tens place?" },
    { alt: [{ cars: 824, share: 4, trap: 26 }, { cars: 1545, share: 5, trap: 39 }, { cars: 1218, share: 6, trap: 23 }] },
  ],
}));
