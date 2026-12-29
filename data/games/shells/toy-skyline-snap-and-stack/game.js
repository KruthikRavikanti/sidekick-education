// Toy Skyline: Snap and Stack. Skill 2.NBT.B.7-1. Add 3-digit numbers, making new tens and hundreds.
// The known slip: writing 14 in one place, or leaving out the new ten and hundred.
Sidekick.game(Sidekick.shell({
  shell: "toyskyline",
  title: "Toy Skyline: Snap and Stack",
  emoji: "🏙",
  premise: "Mayor Duck is building a toy city. Click the blocks together and find each house number!",
  outro: "Ten ones make a new ten. Ten tens make a new hundred.",
  hint: "Click ten bricks into a row. Click ten rows into a floor. Then count each tray.",
  tag: "leaves_out_the_new_ten",
  time: "day",
  rounds: [
    { add: [135, 128], trap: 253 },
    { add: [162, 175], trap: 237 },
    { add: [247, 153], trap: 390 },
    { add: [358, 276], trap: 524 },
    { alt: [{ add: [189, 346], trap: 425 }, { add: [264, 257], trap: 411 }, { add: [375, 248], trap: 513 }] }
  ],
}));
