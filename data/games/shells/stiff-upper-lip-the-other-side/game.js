// Stiff Upper Lip: The Other Side. Skill 7.NS.A.2-1. The sign rules for multiplying, seen on one straight bar with the nose at 0.
// The mistake: a minus times a plus comes out as plus, so -3 × 8 = 24.
Sidekick.game(Sidekick.shell({
  shell: "stiffupperlip",
  title: "Stiff Upper Lip: The Other Side",
  emoji: "💈",
  premise: "These moustaches are waxed into one straight bar. The middle is under a hot towel. Where does the end come out?",
  outro: "One minus sign turns the answer around. A second one turns it back.",
  hint: "It is one straight bar over the nose. If one side goes up, what does the other side do?",
  tag: "one_minus_still_makes_plus",
  rounds: [
    { kind: "bar", at: -2, one: 7 },
    { kind: "bar", at: 3, one: -6, hint: "This end is on the same side as place 1. Does the bar change its mind halfway?" },
    { kind: "bar", at: -3, one: -5, tag: "negative_times_negative_is_negative", hint: "Place 1 goes down. So what does the other side do?" },
    { kind: "bar", at: -6, one: 7, hint: "First up or down. Then six times seven." },
    { alt: [
      { kind: "bar", at: -3, one: 8 },
      { kind: "bar", at: 4, one: -5 },
      { kind: "bar", at: -3, one: -6, tag: "negative_times_negative_is_negative" }
    ] }
  ],
  spares: [
    { kind: "bar", at: -4, one: 2.5, hint: "First up or down. Then four times two and a half." },
    { kind: "bar", at: 5, one: -8, hint: "First up or down. Then five times eight." },
    { kind: "bar", at: -3, one: 7 },
    { kind: "bar", at: -2, one: 8 },
    { kind: "bar", at: 2, one: -11 },
    { kind: "bar", at: 3, one: -3 },
    { kind: "bar", at: -2, one: -6, tag: "negative_times_negative_is_negative" },
    { kind: "bar", at: -4, one: -2, tag: "negative_times_negative_is_negative" }
  ]
}));
