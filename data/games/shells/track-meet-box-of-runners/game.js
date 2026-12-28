// Track Meet: Box of Runners. Skill 6.SP.B.4-3. A box plot shows min, Q1, median, Q3 and max.
// The known slip: drawing the box from the min to the max.
Sidekick.game(Sidekick.shell({
  shell: "trackmeet",
  title: "Track Meet: Box of Runners",
  emoji: "📦",
  premise: "Runners stand in order. Plant the flags and a box plot draws itself on the track.",
  outro: "The box runs from Q1 to Q3. The whiskers reach the min and the max.",
  hint: "Median first: the middle runner. Then find the middle of each half.",
  tag: "box_from_min_to_max",
  rounds: [
    { kind: "box", vals: [2, 4, 5, 7, 8, 10, 12], ask: "Plant the median. Then Q1 and Q3 in the middle of each half." },
    { kind: "box", vals: [1, 3, 4, 8, 9, 10, 15], flags: 5, ask: "Now all five flags: min, Q1, median, Q3, max." },
    { kind: "box", vals: [3, 5, 6, 8, 10, 13], ask: "Six runners. The median stands between two of them.", hint: "With 6 runners the middle is between runner 3 and runner 4." },
    { kind: "box", vals: [2, 3, 5, 6, 9, 11, 12, 14, 16], ask: "Nine runners. Look for flags that go between two runners.", hint: "Each half has 4 runners. Its middle is between the 2nd and the 3rd." },
    { alt: [
      { kind: "box", vals: [4, 5, 9, 10, 11, 16, 18], flags: 5 },
      { kind: "box", vals: [1, 2, 6, 8, 11, 12], flags: 5 },
      { kind: "box", vals: [3, 4, 7, 9, 13, 14, 15], flags: 5 }] }
  ],
}));
