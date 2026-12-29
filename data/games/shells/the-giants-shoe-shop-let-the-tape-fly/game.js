// The Giant's Shoe Shop: Let the Tape Fly. Skill 2.MD.A.3-2. Estimate a length. The known slip: a guess that is far from sensible.
Sidekick.game(Sidekick.shell({
  shell: "giantshoes",
  title: "The Giant's Shoe Shop: Let the Tape Fly",
  emoji: "🎯",
  premise: "Guess how long it is, wind up the tape and let go. Watch out for the big nose!",
  outro: "Look at one unit. Then think how many of them would fit.",
  hint: "Look at one blue piece. How many of those from end to end?",
  tag: "estimates_far_off",
  wall: "#355e3b",
  rounds: [
    { guess: ["pencil", 7, "inches"], trap: 14 },
    { guess: ["hand", 8, "cm"], trap: 20 },
    { guess: ["bed", 6, "feet"], trap: 12 },
    { guess: ["car", 4, "meters"], trap: 10 },
    { alt: [{ guess: ["bus", 12, "meters"], trap: 30 }, { guess: ["spoon", 6, "inches"], trap: 14 }, { guess: ["boot", 10, "feet"], trap: 22 }] }
  ],
}));
