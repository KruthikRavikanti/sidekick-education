// Mirror Maze: The Other Wing. Skill 4.G.A.3-1.
// The idea under lines of symmetry: half of a tile butterfly is lit on one side of a mirror line and the child lights the matching tiles on the other side.
// The known slip: copying the pattern across without flipping it
Sidekick.game(Sidekick.shell({
  shell: "mirror",
  title: "Mirror Maze: The Other Wing",
  emoji: "💎",
  premise: "Half a glass butterfly is lit. Light the other half so it matches in the mirror!",
  outro: "A mirror flips: near stays near, far stays far.",
  hint: "Start with the tiles next to the mirror line. They stay next to it.",
  tag: "copies_without_flipping",
  rounds: [
    { wing: ["x.", "xx", "x."], trap: ["x.", "xx", "x."] },
    { wing: [".x", "xx", "x."], trap: [".x", "xx", "x."] },
    { wing: ["x..", "xx.", ".xx"], trap: ["x..", "xx.", ".xx"] },
    { wing: ["..x", ".xx", "xx.", "x.."], trap: ["..x", ".xx", "xx.", "x.."] },
    { alt: [{ wing: ["x..", ".x.", "xxx", "..x"], trap: ["x..", ".x.", "xxx", "..x"] }, { wing: ["xx.", "x..", "x.x"], trap: ["xx.", "x..", "x.x"] }, { wing: [".xx", "x..", "xx.", "..x"], trap: [".xx", "x..", "xx.", "..x"] }] },
  ],
}));
