// Drop Day: Resale Watch. Skill 7.RP.A.3-1. Percent change = change ÷ what it WAS.
// The known slip: dividing by the new amount.
Sidekick.game(Sidekick.shell({
  shell: "pricecut",
  title: "Drop Day: Resale Watch",
  emoji: "📈",
  premise: "Resale prices jump all day. Measure each jump and post the percent before the chat does.",
  outro: "Percent change is the change compared with what it WAS, up or down.",
  hint: "Which price did it start from? That one is 100%.",
  tag: "percent_of_new_amount",
  rounds: [
    { was: 40, now: 50, trap: 20, ask: "Grandma paid $40. Now they sell for $50. What percent up?" },
    { was: 80, now: 60, trap: 33, ask: "A new color came out, so $80 fell to $60. What percent down?", win: "Down $20. That is one fourth of $80, so 25%." },
    { was: 50, now: 80, trap: 38, ask: "A singer wore them on stage! $50 went to $80. What percent up?", win: "Up $30. That is 30 out of 50, so 60%." },
    { was: 60, now: 120, trap: 50, ask: "Only ten pairs left. $60 went to $120. What percent up?", win: "Up $60, a whole old price more. Double means 100% up.", why: "It went up by a whole $60, and $60 is what it was." },
    { alt: [{ was: 100, now: 80, trap: 25 }, { was: 80, now: 100, trap: 20 }, { was: 50, now: 40, trap: 25 }] },
  ],
}));
