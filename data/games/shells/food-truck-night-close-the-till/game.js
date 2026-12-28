// Food Truck Night: Close the Till. Skill 7.NS.A.3-1. Every ticket moves the total: in goes right, out goes left, a split shares it. The total may go under 0.
// The known slip: dropping a negative sign partway through.
Sidekick.game(Sidekick.shell({
  shell: "foodtruck",
  title: "Food Truck Night: Close the Till",
  emoji: "🌮",
  premise: "Money comes in, money goes out, and the freezer has a mind of its own. Follow every ticket to the end of the night.",
  outro: "Take it one ticket at a time, and keep the sign at every stop.",
  hints: ["Do one ticket. Is that money in, or money out?", "Out goes left, even past 0. Count one jump for each item."],
  tag: "drops_a_negative_sign",
  rounds: [
    { kind: "till", start: -6, tickets: [{ t: "Sold 4 tacos", by: 5, times: 4 }, { t: "2 refunds", by: -5, times: 2 }], trap: [14, 24], ask: "Taco night! We start the evening owing $6. Where does the till end up?" },
    { kind: "till", start: 10, step: 0.5, tickets: [{ t: "Pay 3 helpers", by: -8, times: 3 }, { t: "A tip", by: 2.5, times: 1 }], trap: [-14, -16.5], ask: "Payday. There is $10 in the till. Where does it end up?" },
    { kind: "till", cold: true, start: 6, step: 0.5, tickets: [{ t: "Falls for 4 hours", by: -2.5, times: 4 }, { t: "Door open 1 hour", by: 1.5, times: 1 }], trap: [-4, -5.5], ask: "Will the ice pops freeze? It is 6° now. Where does it end up?" },
    { kind: "till", start: -36, step: 0.5, tickets: [{ t: "Split 3 ways", split: 3 }, { t: "2 drinks", by: 4.5, times: 2 }], trap: [12, 21], ask: "We owe $36. Three trucks split it. Then we sell 2 drinks." },
    { alt: [{ kind: "till", start: -12, step: 0.5, tickets: [{ t: "Sold 3 bowls", by: 6.5, times: 3 }, { t: "4 refunds", by: -3, times: 4 }], trap: [7.5, 19.5], ask: "It rained all day and we owe $12. Where does the till end up?" }, { kind: "till", cold: true, start: 3, step: 0.5, tickets: [{ t: "Falls for 3 hours", by: -3.5, times: 3 }, { t: "Falls 1 more hour", by: -2, times: 1 }], trap: [-7.5, -5.5], ask: "New ice cream needs −9° or colder. It is 3° now. Do we make it?" }, { kind: "till", start: -24, step: 0.5, tickets: [{ t: "Split 4 ways", split: 4 }, { t: "3 parking fees", by: -2.5, times: 3 }], trap: [-6, 1.5], ask: "We owe $24. Four trucks split it. Then we pay to park." }] }
  ],
}));
