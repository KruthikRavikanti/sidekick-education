// Moving Day: Same Toys, Fewer Boxes. Skill 1.NBT.B.2-1.
// Ten ones are one ten, played by loading a second truck with the same number of toys using one box fewer.
// Leaving the tenth box's toys behind (52 as 4 boxes and 2 loose) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "movers",
  title: "Moving Day: Same Toys, Fewer Boxes",
  emoji: "🚚",
  friend: "Sam",
  premise: "Sam's truck is packed and ready. Your truck is a little smaller: it fits one box fewer. It still has to carry just as many toys.",
  outro: "One ten is the same as ten ones. 52 is 5 tens and 2 ones, and it is also 4 tens and 12 ones.",
  hint: "One box did not fit. How many toys were in it? They still have to come along.",
  tag: "loses_a_ten",
  rounds: [
    { match: 52 },
    { match: 34 },
    { match: 61 },
    { match: 70, hint: "Sam has no loose toys at all. But one of Sam's boxes will not fit on your truck. Where do its ten toys go?" },
    { match: 43, cap: 2, say: "A tiny truck this time: two boxes fewer. All the toys from both boxes still have to come along.", hint: "Two boxes did not fit. That is two tens. How many toys ride loose now?" },
    { alt: [{ match: 45 }, { match: 83 }, { match: 27 }, { match: 90 }, { match: 56 }] },
  ],
}));
