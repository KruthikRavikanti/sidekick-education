// Moving Day: Teen Numbers. Skill K.NBT.A.1-3.
// A teen number is one ten and some ones: a truck arrives with 11 to 19 loose toys and no boxes, the child sweeps ten
// of them into one box, pulls the tape, and lays the card of the loose toys on the zero of the 10: 10 and 3 is 13.
// The known slip: not seeing the group of ten, or writing 103.
Sidekick.game(Sidekick.shell({
  shell: "movers",
  title: "Moving Day: Teen Numbers",
  emoji: "📦",
  premise: "Toys on the move! Pack ten in one box. Then lay the little number on the zero and see the teen number.",
  outro: "A teen number is one ten and some ones.",
  hint: "Ten toys go in the box. The rest stay loose. Lay their number on the zero!",
  tag: "counts_all_by_ones",
  rounds: [
    { count: [0, 13], trap: 103, why: "Lay the 3 ON the zero. 10 and 3 is 13." },
    { count: [0, 16], trap: 106, why: "Lay the 6 ON the zero. 10 and 6 is 16." },
    { count: [0, 11], trap: 101, why: "Lay the 1 ON the zero. 10 and 1 is 11." },
    { count: [0, 18], trap: 108, why: "Lay the 8 ON the zero. 10 and 8 is 18." },
    { alt: [{ count: [0, 15], trap: 105, why: "Lay the 5 ON the zero. 10 and 5 is 15." }, { count: [0, 12], trap: 102, why: "Lay the 2 ON the zero. 10 and 2 is 12." }, { count: [0, 17], trap: 107, why: "Lay the 7 ON the zero. 10 and 7 is 17." }, { count: [0, 14], trap: 104, why: "Lay the 4 ON the zero. 10 and 4 is 14." }, { count: [0, 19], trap: 109, why: "Lay the 9 ON the zero. 10 and 9 is 19." }] }
  ],
}));
