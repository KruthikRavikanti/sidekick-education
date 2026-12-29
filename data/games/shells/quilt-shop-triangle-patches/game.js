// Quilt Shop: Triangle Patches. Skill 6.G.A.1-2.
// The area of any triangle as half of a parallelogram: the child swings the triangle's twin round a pin, pulls that much new cloth, and cuts it in half.
// The known slip: forgetting to halve, or using a slanted side as the height
Sidekick.game(Sidekick.shell({
  shell: "snip",
  title: "Quilt Shop: Triangle Patches",
  emoji: "✂️",
  premise: "A very large dog needs his quilt mended. Every triangle has a twin that helps you measure it.",
  outro: "A triangle is half of base × height.",
  hint: "Picture its twin next to it. Together they are base × height. You need half.",
  tag: "forgets_to_halve",
  rounds: [
    { tri: [6, 3], peak: 4, side: 5, trap: 18 },
    { tri: [4, 4], peak: 0, trap: 16 },
    { tri: [6, 4], peak: 3, side: 5, trap: 15 },
    { tri: [8, 3], peak: 4, side: 5, trap: 24 },
    { alt: [{ tri: [9, 4], peak: 3, side: 5, trap: 36 }, { tri: [10, 3], peak: 4, side: 5, trap: 30 }, { tri: [6, 6], peak: 0, trap: 36 }, { tri: [7, 4], peak: 3, side: 5, trap: 28 }, { tri: [8, 4], peak: 3, side: 5, trap: 20 }] }
  ],
}));
