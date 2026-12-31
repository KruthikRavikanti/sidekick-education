// Mouse Moon: Moon Hops. Skill 4.NF.B.4-2. A whole number times a fraction is that many copies of it: 3 x 2/5 = 6/5.
// The known slip: 3 x 2/5 read as the mixed number 3 2/5.
Sidekick.game(Sidekick.shell({
  shell: "mousemoon", sky: "teal",
  title: "Mouse Moon: Moon Hops",
  emoji: "🚀",
  premise: "Pip hops across the moon. Every hop is just as long. Put the pillow where he lands!",
  outro: "3 × {2/5} is 3 hops of 2 fifths: {6/5}. It is not 3 and {2/5}.",
  hint: "Look at one jump. How many small steps is it? Now do them all.",
  tag: "times_as_a_mixed_number",
  rounds: [
    { hop: [3, 2, 5] },
    { hop: [4, 3, 8] },
    { hop: [5, 1, 2], laid: true },
    { hop: [2, 5, 6] },
    { alt: [{ hop: [3, 3, 4] }, { hop: [4, 2, 3] }, { hop: [2, 4, 5], laid: "right" }] },
  ],
  spares: [{ hop: [2, 2, 3] }, { hop: [5, 3, 4], laid: true }, { hop: [3, 4, 7] }],
}));
