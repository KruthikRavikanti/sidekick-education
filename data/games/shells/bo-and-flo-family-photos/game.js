// Bo and Flo: Family Photos. Skill 1.OA.B.4-2. The four facts of one family, and the whole in its right place.
// The known slip: the whole in the wrong place (13 + 6 = 7, or 7 - 6 = 13).
Sidekick.game(Sidekick.shell({
  shell: "boandflo",
  title: "Bo and Flo: Family Photos",
  emoji: "👑",
  sky: "studio",
  premise: "It is photo day and the seal family stands in a muddle. Swap them until every photo is true!",
  outro: "Three numbers make one family and four facts.",
  hint: "The seal with the crown is the whole. Where does the whole go?",
  tag: "whole_in_wrong_spot",
  rounds: [
    { ok: ["2 + 3 = 5"], photos: ["3 + 5 = 2"], trap: ["5 + 3 = 2"] },
    { photos: ["3 - 8 = 5", "5 - 8 = 3"], trap: ["5 - 3 = 8", "3 - 5 = 8"], hint: "A minus photo starts with the whole. Then one part leaves." },
    { photos: ["6 + 12 = 6", "6 - 6 = 12"], trap: ["12 + 6 = 6", "6 - 12 = 6"], hint: "Twins! 6 and 6 make 12." },
    { ok: ["4 + 9 = 13"], photos: ["13 + 9 = 4", "4 - 9 = 13", "9 - 13 = 4"], trap: ["13 + 4 = 9", "9 - 4 = 13", "9 - 13 = 4"] },
    { alt: [
      { photos: ["13 + 6 = 7", "6 + 13 = 7", "7 - 13 = 6", "6 - 13 = 7"], trap: ["13 + 6 = 7", "13 + 7 = 6", "7 - 6 = 13", "6 - 7 = 13"] },
      { photos: ["12 + 5 = 7", "5 + 12 = 7", "7 - 12 = 5", "5 - 12 = 7"], trap: ["12 + 5 = 7", "12 + 7 = 5", "7 - 5 = 12", "5 - 7 = 12"] },
      { photos: ["14 + 6 = 8", "6 + 14 = 8", "8 - 14 = 6", "6 - 14 = 8"], trap: ["14 + 6 = 8", "14 + 8 = 6", "8 - 6 = 14", "6 - 8 = 14"] },
    ] },
  ],
}));
