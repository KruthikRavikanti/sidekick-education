// Laundry Day: Odd or Even?. Skill 2.OA.C.3-1.
// Odd and even by pairing: the child pulls socks onto each other until every penguin has two (so 9 is 4 pairs and one cold foot) and then raises a flag, even when every sock has a partner and odd when one is left over.
// The known slip: thinking odd means 'strange' or that big numbers are even
Sidekick.game(Sidekick.shell({
  shell: "socks",
  title: "Laundry Day: Odd or Even?",
  emoji: "🧦",
  premise: "The penguins have cold feet! Pair up the socks. Does one foot stay cold?",
  outro: "Even: every one has a partner. Odd: one is left over.",
  hint: "Two socks make a pair. Is one left without a partner?",
  tag: "big_numbers_are_even",
  rounds: [
    { socks: 6 },
    { socks: 9 },
    { socks: 14 },
    { socks: 11 },
    { alt: [{ socks: 15 }, { socks: 12 }, { socks: 17 }, { socks: 8 }, { socks: 13 }] }
  ],
}));
