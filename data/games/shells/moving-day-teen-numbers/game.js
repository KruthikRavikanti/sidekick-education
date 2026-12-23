// Moving Day: Teen Numbers. Skill K.NBT.A.1-3.
// A teen number is one ten and some ones: a truck arrives with 11 to 19 loose toys and no boxes, the child packs ten of them into one box and then says how many boxes and how many loose toys there are.
// The known slip: counting every toy by ones and never seeing the group of ten
Sidekick.game(Sidekick.shell({
  shell: "movers",
  title: "Moving Day: Teen Numbers",
  emoji: "📦",
  premise: "A pile of loose toys! Pack ten into one box. Then see what is left.",
  outro: "A teen number is one ten and some ones.",
  hint: "Count out ten toys and pack them into one box. How many are still loose?",
  tag: "counts_all_by_ones",
  rounds: [
    { count: [0, 13], trap: 31, why: "One box is 1 ten, so it goes in the tens place. The loose toys go in the ones place." },
    { count: [0, 16], trap: 61, why: "One box is 1 ten, so it goes in the tens place. The loose toys go in the ones place." },
    { count: [0, 11], trap: 101, why: "One box is 1 ten, so it goes in the tens place. The loose toys go in the ones place." },
    { count: [0, 18], trap: 81, why: "One box is 1 ten, so it goes in the tens place. The loose toys go in the ones place." },
    { alt: [{ count: [0, 15], trap: 51, why: "One box is 1 ten, so it goes in the tens place. The loose toys go in the ones place." }, { count: [0, 12], trap: 21, why: "One box is 1 ten, so it goes in the tens place. The loose toys go in the ones place." }, { count: [0, 17], trap: 71, why: "One box is 1 ten, so it goes in the tens place. The loose toys go in the ones place." }, { count: [0, 14], trap: 41, why: "One box is 1 ten, so it goes in the tens place. The loose toys go in the ones place." }, { count: [0, 19], trap: 91, why: "One box is 1 ten, so it goes in the tens place. The loose toys go in the ones place." }] }
  ],
}));
