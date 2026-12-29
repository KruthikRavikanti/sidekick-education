// Ferry Dock: Send the Fleet. Skill 4.NBT.B.6-2. Partial quotients: 852 ÷ 6 is 100 + 40 + 2 boats.
// The known slip: no idea which chunk to start with, so one at a time, or a lost hundred.
Sidekick.game(Sidekick.shell({
  shell: "ferrydock", sky: "day",
  title: "Ferry Dock: Send the Fleet",
  emoji: "⛴️",
  premise: "Too many cars! Send 100 boats, 10 boats or just 1. Watch the line get shorter!",
  outro: "Take big easy chunks first, then add up the boats.",
  hint: "Would 100 boats be too many? If not, send them first!",
  tag: "no_reasonable_chunk",
  rounds: [
    { cars: 852, fleet: 6, trap: 42 },
    { cars: 728, fleet: 7, trap: 14, hint: "100 boats of 7 take 700 cars. Are there that many?" },
    { cars: 1350, fleet: 9, trap: 15, hint: "15 boats take only 135 cars. Look at the line!" },
    { cars: 2416, fleet: 8, trap: 32, hint: "How many times can you send 100 boats of 8?" },
    { alt: [{ cars: 1535, fleet: 5, trap: 37 }, { cars: 924, fleet: 7, trap: 32 }, { cars: 2436, fleet: 6, trap: 46 }] },
  ],
}));
