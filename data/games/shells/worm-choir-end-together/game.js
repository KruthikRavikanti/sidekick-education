// Worm Choir: End Together. Skill 5.NF.A.1-2. Add and subtract fractions with unlike denominators.
// The known slip: adding tops and bottoms, 1/2 + 1/3 = 2/5.
Sidekick.game(Sidekick.shell({
  shell: "wormchoir",
  title: "Worm Choir: End Together",
  emoji: "🎵",
  premise: "Two big worms sing a duet. Build a little choir, all one size, that ends at the very same moment!",
  outro: "To add fractions, find one size that fits both. Then count how many.",
  hints: ["Look at the shining lines. Which little worm lands on both?", "Pick a size that both bottom numbers go into."],
  tag: "adds_tops_and_bottoms",
  sky: 1,
  rounds: [
    { kind: "duet", a: [1, 2], b: [1, 3], sizes: [4, 5, 6, 8] },
    { kind: "duet", a: [1, 2], b: [1, 4], sizes: [3, 6, 5, 4] },
    { kind: "duet", a: [7, 12], b: [1, 3], minus: true, sizes: [12, 9, 5, 8], ask: "{7/12} of the song is planned. {1/3} is a nap. Fill the rest!" },
    { kind: "duet", a: [2, 3], b: [1, 4], sizes: [6, 7, 8, 12] },
    { alt: [{ kind: "duet", a: [1, 4], b: [2, 3], sizes: [7, 8, 10, 12] }, { kind: "duet", a: [1, 2], b: [2, 5], sizes: [6, 7, 8, 10] }, { kind: "duet", a: [7, 12], b: [1, 4], minus: true, sizes: [5, 8, 10, 12] }] }
  ],
}));
