// Bus Stop: Hop On, Hop Off. Skill K.OA.A.2-1.
// Add-to and take-from stories within 10, played as riders hopping on and off a bus.
// Adding the two numbers even when riders get off (5 riders, 2 get off, "7") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "bus",
  title: "Bus Stop: Hop On, Hop Off",
  emoji: "🚌",
  premise: "You drive the bus! Riders hop on and off.",
  outro: "On means more. Off means fewer.",
  hint: "On means more. Off means fewer. Count who is on the bus.",
  tag: "adds_in_a_take_away_story",
  rounds: [
    { on: [3, 2], trap: 3, tag: "answers_with_a_given_number" },
    { off: [5, 2], trap: 7 },
    { on: [4, 4], trap: 4, tag: "answers_with_a_given_number" },
    { off: [8, 3], trap: 11 },
    { alt: [{ off: [7, 2], trap: 9 }, { off: [9, 4], trap: 13 }, { off: [6, 3], trap: 9 }, { off: [10, 4], trap: 14 }] },
  ],
}));
