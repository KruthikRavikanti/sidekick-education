// Beat Lab: Part or Whole. Skill 6.RP.A.1-2. Tell a part to part ratio from a part to whole ratio.
// The known slip: comparing with the other part when the question asks about all hits, and the other way round.
Sidekick.game(Sidekick.shell({
  shell: "beatlab",
  title: "Beat Lab: Part or Whole",
  emoji: "💿",
  premise: "Cut a record out of kicks and snares. Every hit is one slice. All hits is the whole disc.",
  outro: "Part to part compares two colors. Part to whole compares one color with the whole disc.",
  hints: ["All hits means every slice on the record.", "Is the question about two parts, or about a part and everything?"],
  tag: "part_to_part_for_whole",
  rounds: [
    { kind: "disc", a: 3, b: 5, of: "kick" },
    { kind: "spin", kicks: 4, snares: 7, first: "kick", to: "all", chips: [4, 7, 11, 3], trap: [4, 7] },
    { kind: "spin", kicks: 5, snares: 2, first: "snare", to: "part", chips: [5, 2, 7, 3], trap: [2, 7], hint: "Two parts only: snares and kicks. Leave out the whole." },
    { kind: "disc", a: 2, b: 6, of: "snare", hats: true, hint: "All hits includes the hats too." },
    { alt: [{ kind: "disc", a: 4, b: 7, of: "snare" }, { kind: "spin", kicks: 3, snares: 6, first: "snare", to: "all", chips: [3, 6, 9, 2], trap: [6, 3] }, { kind: "disc", a: 2, b: 7, of: "kick" }] }
  ],
}));
