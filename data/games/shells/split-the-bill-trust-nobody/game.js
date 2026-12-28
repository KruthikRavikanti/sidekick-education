// Split the Bill: Trust Nobody. Skill 6.NS.B.2-2. Checking a quotient by multiplying back.
// The known slip: not checking at all.
Sidekick.game(Sidekick.shell({
  shell: "splitbill",
  title: "Split the Bill: Trust Nobody",
  emoji: "🫙",
  premise: "Dave did the division on a napkin. Before anyone pays, multiply it back.",
  outro: "Quotient times divisor must make the bill. If not, somebody did it on a napkin.",
  hint: "Let everybody pay what Dave says. Does the jar reach the line?",
  tag: "does_not_check",
  rounds: [
    { proof: [4200, 14, 30] },
    { proof: [7548, 12, 629] },
    { proof: [1896, 24, 78] },
    { proof: [2730, 26, 105] },
    { alt: [{ proof: [5400, 18, 30] }, { proof: [1935, 15, 129] }, { proof: [3264, 32, 112] }] }
  ],
}));
