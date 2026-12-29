// Frog Hops: Meet on a Pad. Skill 6.NS.B.4-2.
// Least common multiple: two frogs jump by different sizes and the child hops both until they share a pad for the first time.
// The known slip: multiplying the two jump sizes every time, which is a shared pad but not always the first
Sidekick.game(Sidekick.shell({
  shell: "frog",
  title: "Frog Hops: Meet on a Pad",
  emoji: "🦆",
  premise: "Two frogs, two sizes of jump. Hop them until they share a pad for the first time!",
  outro: "The first pad both land on is the least common multiple.",
  hint: "Count by one jump size, then by the other. Which number comes up in both lists first?",
  tag: "multiplies_the_two_numbers",
  rounds: [
    { meet: [2, 4], trap: 8 },
    { meet: [4, 6], trap: 24 },
    { meet: [3, 9], trap: 27 },
    { meet: [4, 10], trap: 40 },
    { alt: [{ meet: [6, 9], trap: 36 }, { meet: [2, 6], trap: 12 }, { meet: [3, 6], trap: 18 }, { meet: [4, 8], trap: 32 }, { meet: [6, 4], trap: 24 }] },
  ],
}));
