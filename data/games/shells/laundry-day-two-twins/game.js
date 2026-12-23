// Laundry Day: Two Twins. Skill 2.OA.C.3-2.
// An even number is a sum of two equal addends: the child deals an even number of socks out to two twins until the basket is empty and both have the same, and the screen writes 6 + 6 = 12.
// The known slip: handing out all the socks but not the same number to each
Sidekick.game(Sidekick.shell({
  shell: "socks",
  title: "Laundry Day: Two Twins",
  emoji: "🧺",
  premise: "Two twins want the same number of socks each. Hand them all out.",
  outro: "An even number is two equal groups.",
  hint: "Give one to each twin, turn by turn, until the basket is empty.",
  tag: "writes_unequal_addends",
  rounds: [
    { twins: 6 },
    { twins: 10 },
    { twins: 14 },
    { twins: 8 },
    { alt: [{ twins: 12 }, { twins: 16 }, { twins: 18 }, { twins: 20 }, { twins: 14, trap: [9, 5] }] }
  ],
}));
