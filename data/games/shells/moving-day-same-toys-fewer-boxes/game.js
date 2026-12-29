// Moving Day: Same Toys, Fewer Boxes. Skill 1.NBT.B.2-1.
// Ten ones are one ten, played by carrying all the toys to a truck with room for one box fewer: the last box is dropped on
// the bench, bursts open, and its ten toys ride along loose. Leaving that box on the other truck (52 as 42) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "movers",
  title: "Moving Day: Same Toys, Fewer Boxes",
  emoji: "🚚",
  friend: "Sam",
  premise: "Sam's truck broke down! Carry all the toys to your truck. It has room for one box fewer, but nobody may stay there.",
  outro: "One ten is the same as ten ones. 52 is 5 tens and 2 ones. It is also 4 tens and 12 ones.",
  hint: "One box does not fit. Drop it on the bench: ten toys can ride there!",
  tag: "loses_a_ten",
  rounds: [
    { match: 52 },
    { match: 34 },
    { match: 61 },
    { match: 70, hint: "One box will not fit on your shelf. Where can its ten toys sit?" },
    { match: 43, cap: 2, say: "A tiny truck! It has room for two boxes fewer.", hint: "Two boxes do not fit. Drop both on the bench!" },
    { alt: [{ match: 45 }, { match: 83 }, { match: 27 }, { match: 90 }, { match: 56 }] },
  ],
}));
