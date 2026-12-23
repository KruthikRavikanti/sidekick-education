// Quilt Shop: Triangle Patches. Skill 6.G.A.1-2.
// The area of any triangle as half of a parallelogram: the child gives the triangle its turned-round twin, sees base × height, and takes half.
// The known slip: forgetting to halve, or using a slanted side as the height
Sidekick.game(Sidekick.shell({
  shell: "snip",
  title: "Quilt Shop: Triangle Patches",
  emoji: "✂️",
  premise: "Triangle patches! Every triangle has a twin that makes a slanted patch with it.",
  outro: "A triangle is half of base × height.",
  hint: "Picture its twin next to it. Together they are base × height. You need half.",
  tag: "forgets_to_halve",
  rounds: [
    { tri: [6, 4], peak: 3, side: 5, trap: 24 },
    { tri: [4, 4], peak: 0, trap: 16 },
    { tri: [6, 4], peak: 3, side: 5, trap: 15 },
    { tri: [8, 3], peak: 4, side: 5, trap: 24 },
    { alt: [{ tri: [9, 4], peak: 3, side: 5, trap: 36 }, { tri: [10, 3], peak: 4, side: 5, trap: 30 }, { tri: [6, 6], peak: 0, trap: 36 }, { tri: [7, 4], peak: 3, side: 5, trap: 28 }, { tri: [8, 4], peak: 3, side: 5, trap: 20 }] }
  ],
}));
