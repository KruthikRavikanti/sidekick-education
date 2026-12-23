// Laundry Day: Odd or Even?. Skill 2.OA.C.3-1.
// Odd and even by pairing: the child hangs a number of socks on the line in pairs (so 9 is built as 4 pairs and one more) and then says what the line shows, even when every sock has a partner and odd when one is left over.
// The known slip: thinking odd means 'strange' or that big numbers are even
Sidekick.game(Sidekick.shell({
  shell: "socks",
  title: "Laundry Day: Odd or Even?",
  emoji: "🧦",
  premise: "The wash is done. Hang it up two by two and see if anything is left without a partner.",
  outro: "Even: every one has a partner. Odd: one is left over.",
  hint: "Hang them in pairs. Is one left without a partner?",
  tag: "big_numbers_are_even",
  rounds: [
    { socks: 6 },
    { socks: 9 },
    { socks: 14 },
    { socks: 11 },
    { alt: [{ socks: 15 }, { socks: 12 }, { socks: 17 }, { socks: 8 }, { socks: 13 }] }
  ],
}));
