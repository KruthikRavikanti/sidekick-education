// Bo and Flo: Twirl the Baton. Skill 1.OA.B.3-1. 3 + 8 has the same total as 8 + 3.
// The known slip: thinking a new order makes a new total, so 3 + 8 is counted again and comes out different.
Sidekick.game(Sidekick.shell({
  shell: "boandflo",
  title: "Bo and Flo: Twirl the Baton",
  emoji: "🦭",
  sky: "dawn",
  premise: "Flo wants a baton just like Bo's, but hers starts at the other end. Build it, then twirl!",
  outro: "You can add in any order. The total stays the same.",
  hint: "No ball comes and no ball goes when it turns.",
  tag: "order_changes_total",
  rounds: [
    { twirl: [5, 2], trap: 4, hint: "Bo has 5 red balls. Flo needs the same 5." },
    { flag: [8, 3], trap: 10, teach: 2 },
    { twirl: [6, 9], trap: 7 },
    { flag: [9, 4], trap: 12 },
    { alt: [{ flag: [6, 0], trap: 7 }, { twirl: [3, 8], trap: 4 }, { flag: [5, 9], trap: 15 }] },
  ],
}));
