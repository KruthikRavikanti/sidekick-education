// Beat Lab: 3 for Every 2. Skill 6.RP.A.1-1. Describe and build a ratio, in the order of the words.
// The known slip: swapping the order, 2 to 3 for 3 to 2.
Sidekick.game(Sidekick.shell({
  shell: "beatlab",
  title: "Beat Lab: 3 for Every 2",
  emoji: "🥁",
  premise: "Program a drum machine with ratios. Swap the order and the drummer plays exactly that. Loudly.",
  outro: "A ratio keeps the order of the words: 3 kicks for every 2 snares is 3 to 2.",
  hints: ["The first word goes with the first number.", "Look at the groups. Does every hit have a place?"],
  tag: "swaps_the_order",
  rounds: [
    { kind: "make", a: 3, b: 2, first: "kick", ask: "The dance crew wants kicks to snares at 3 to 2. Program it." },
    { kind: "make", a: 1, b: 4, first: "snare", ask: "Slow song. The singer wants snares to kicks at 1 to 4." },
    { kind: "label", kicks: 5, snares: 3, first: "snare", chips: [5, 8, 3, 2], trap: [5, 3], ask: "Label this beat for the drummer. What is the ratio of snares to kicks?" },
    { kind: "make", a: 3, b: 2, first: "kick", times: 2, ask: "The crew wants it longer: 3 kicks for every 2 snares, twice." },
    { alt: [{ kind: "make", a: 2, b: 1, first: "snare", times: 3 }, { kind: "make", a: 3, b: 4, first: "snare", times: 2 }, { kind: "label", kicks: 4, snares: 7, first: "snare", chips: [4, 11, 7, 3], trap: [4, 7] }] }
  ],
}));
