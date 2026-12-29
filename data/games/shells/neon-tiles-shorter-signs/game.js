// Neon Tiles: Shorter Signs. Skill 7.EE.A.1-1. Only the same kind of term can join; opposites cancel; halves make wholes.
// The known slip: joining x terms with plain numbers, 3x + 5 = 8x.
Sidekick.game(Sidekick.shell({
  shell: "neontiles",
  title: "Neon Tiles: Shorter Signs",
  emoji: "🕹️",
  premise: "Oz pays for every glowing letter. Join the tiles, zap the opposites and make his signs shorter.",
  outro: "Like terms join. Bars go with bars and squares go with squares.",
  hints: ["Which tubes hold the same kind of tile? Join those.", "A solid tile and a hollow one make 0. Zap them."],
  tag: "combined_unlike_terms",
  rounds: [
    { join: "3x + 5 - x + 2" },
    { join: "0.5x + 3 + 1.5x", ask: "Two of these tubes belong together. Halves can snap into wholes.", win: "½x + 1½x = 2x. The 3 has no partner, so it stays." },
    { join: "2 - 3x + x - 5" },
    { join: "2x + 3y + 1 - 2x + y", win: "The x bars cancel out. 3y + y is 4y, so 4y + 1 is left." },
    { alt: [{ join: "4x - 3 - x + 5" }, { join: "0.5x - 4 + 2.5x + 1" }, { join: "-2x + 6 + 5x - 1" }] }
  ],
}));
