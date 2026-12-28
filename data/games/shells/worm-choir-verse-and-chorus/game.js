// Worm Choir: Verse and Chorus. Skill 4.NF.B.3-2. Write a fraction as a sum in more than one way.
// The known slip: thinking there is only one way, so the chorus is a copy of the verse.
Sidekick.game(Sidekick.shell({
  shell: "wormchoir",
  title: "Worm Choir: Verse and Chorus",
  emoji: "🎶",
  premise: "Worms sing for as long as they are. Fill two logs with worms and hear your own song!",
  outro: "You can split a fraction in many ways. The total stays the same.",
  hints: ["Count the marks on the log. Which worms add up to that?", "Trade one long worm for two short ones."],
  tag: "only_one_way",
  sky: 0,
  rounds: [
    { kind: "twice", bar: [3, 4], ways: [[1, 2], [1, 1, 1]], trap: [1, 2], worms: { 1: 4, 2: 2 }, ask: "A sleepy song for a snail. Verse and chorus: {3/4} each. No copying!" },
    { kind: "twice", bar: [5, 6], ways: [[1, 4], [2, 3]], trap: [2, 3], worms: { 1: 4, 2: 2, 3: 2, 4: 1 }, ask: "Birthday song for a beetle! Verse and chorus: {5/6} each. No copying!" },
    { kind: "twice", bar: [5, 5], ways: [[2, 3], [1, 4]], trap: [2, 3], worms: { 1: 3, 2: 2, 3: 2, 4: 1 }, ask: "The ants want a march. Verse and chorus: {5/5} each. No copying!" },
    { kind: "twice", bar: [7, 8], ways: [[3, 4], [2, 5]], trap: [3, 4], worms: { 1: 3, 2: 2, 3: 2, 4: 2, 5: 1 }, ask: "A love song for a toad. Verse and chorus: {7/8} each. No copying!" },
    { alt: [{ kind: "twice", bar: [5, 8], ways: [[1, 4], [2, 3]], trap: [2, 3], worms: { 1: 4, 2: 2, 3: 2, 4: 1 }, ask: "The big finale! Verse and chorus: {5/8} each. No copying!" }, { kind: "twice", bar: [4, 5], ways: [[1, 3], [2, 2]], trap: [1, 3], worms: { 1: 4, 2: 3, 3: 2 }, ask: "The big finale! Verse and chorus: {4/5} each. No copying!" }, { kind: "twice", bar: [6, 6], ways: [[2, 4], [3, 3]], trap: [2, 4], worms: { 1: 3, 2: 2, 3: 2, 4: 2 }, ask: "The big finale! Verse and chorus: {6/6} each. No copying!" }] }
  ],
}));
