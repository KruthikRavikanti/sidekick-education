// Ground, Swallow Me: Deeper, Please. Skill 7.NS.A.1-5. Add and subtract rational numbers fluently.
// The mistake: the minus counts only for the whole number, so -2 1/2 goes 2 down and 1/2 back up.
Sidekick.game(Sidekick.shell({
  shell: "swallowme",
  title: "Ground, Swallow Me: Deeper, Please",
  emoji: "🚧",
  premise: "Some moments are so embarrassing that people want to sink into the ground. The night crew makes it happen.",
  outro: "The minus belongs to the whole mixed number: −2{1/2} is 2 down and then {1/2} more down.",
  hint: "Start at yesterday's level. The part goes the same way as the whole number.",
  tag: "minus_only_on_the_whole",
  rounds: [
    { dig: ["-2 1/2", "+3/4"], who: "He waved back. She meant someone else." },
    { dig: ["1 1/4", "-3 3/4"], who: "She called the teacher Mom." },
    { dig: ["0.5", "-4.25", "+1.75"], who: "The waiter said: enjoy! He said: you too!" },
    { dig: ["-1 2/3", "-3 2/3"], who: "She pushed. The door said pull." },
    { alt: [
      { dig: ["4", "-6 1/2"], who: "He sang along. The song had stopped." },
      { dig: ["2", "-4.5", "-(-1)"], who: "She said bye. Then they walked the same way." },
      { dig: ["-2 2/3", "-1/3", "+1 1/3"], who: "He laughed. It was not a joke." }] }
  ],
  spares: [
    { dig: ["-3 1/2", "-(-1 1/4)"], who: "She pushed. The door said pull." },
    { dig: ["-1 1/2", "-1 3/4"], who: "He held the door. For ten minutes." },
    { dig: ["1/2", "-3 1/2"], who: "She hugged him. He wanted to shake hands." },
    { dig: ["1.75", "-4.5", "-0.75"], who: "He told the story. To the person who told it to him." },
    { dig: ["1/3", "-3 1/3", "+2/3"], who: "She talked to a mannequin. For a while." }
  ],
}));
