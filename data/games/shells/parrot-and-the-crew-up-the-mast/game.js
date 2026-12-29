// Parrot and the Crew: Up the Mast. Skill 3.OA.C.7-4. Think 7 times what is 42, starting from 7 × 5.
// The known slip: counting up from zero and losing track, so the answer is one or two off.
Sidekick.game(Sidekick.shell({
  shell: "piratecrew",
  title: "Parrot and the Crew: Up the Mast",
  emoji: "🦜",
  premise: "How many coins will each pirate get? Send the parrot up the mast to say it. Then deal!",
  outro: "To divide, think of the times fact.",
  hint: "Start at 5 each. Is that too many coins, or not enough?",
  tag: "skip_count_lost_track",
  sea: "sunset",
  rounds: [
    { each: [30, 5], trap: 5 },
    { each: [28, 7], trap: 5 },
    { each: [42, 7], trap: 5 },
    { each: [72, 9], trap: 7 },
    { alt: [{ each: [56, 8], trap: 6 }, { each: [63, 9], trap: 8 }, { each: [48, 6], trap: 7 }] }
  ],
}));
