// Bus Stop: Top Deck First. Skill 1.OA.C.6-4.
// Using ten to subtract (13 - 4 = 13 - 3 - 1), played as riders hopping off a double-decker bus, top deck first.
// Emptying the top deck and then adding the leftover instead of taking it away (13 - 4 = 11) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "bus",
  title: "Bus Stop: Top Deck First",
  emoji: "🚌",
  premise: "The bus is packed. The top deck gets off first!",
  outro: "Get to ten first. Then take the rest away.",
  hint: "Top deck off first. That leaves ten. Who else gets off?",
  tag: "adds_the_leftover",
  rounds: [
    { off: [13, 4], trap: 11 },
    { off: [12, 5], trap: 13 },
    { off: [15, 7], trap: 12 },
    { off: [14, 6], trap: 12 },
    { alt: [{ off: [16, 8], trap: 12 }, { off: [13, 5], trap: 12 }, { off: [11, 3], trap: 12 }, { off: [14, 5], trap: 11 }, { off: [17, 9], trap: 12 }] },
  ],
}));
