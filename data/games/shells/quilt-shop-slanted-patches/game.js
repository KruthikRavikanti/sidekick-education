// Quilt Shop: Slanted Patches. Skill 6.G.A.1-3.
// The area of a parallelogram by cutting and moving: a four-picture lesson (base and straight-up height, snip the corner, slide it over, a rectangle), then the child snips and slides a patch by hand and counts the cloth.
// The known slip: multiplying the base by the slanted side instead of the straight-up height
Sidekick.game(Sidekick.shell({
  shell: "snip",
  title: "Quilt Shop: Slanted Patches",
  emoji: "✂️",
  premise: "The quilt needs slanted patches. How many squares of cloth does each one take?",
  outro: "Snip and slide: a slanted patch is a rectangle in disguise. Base × height.",
  hint: "Which number goes straight up? That is the height. The slanted side does not count.",
  tag: "uses_the_slanted_side",
  rounds: [
    { para: [5, 4], lean: 3, side: 5, trap: 25 },
    { para: [6, 3], lean: 4, side: 5, trap: 30 },
    { para: [4, 4], lean: 3, side: 5, trap: 20 },
    { para: [7, 3], lean: 4, side: 5, trap: 35 },
    { alt: [{ para: [6, 4], lean: 3, side: 5, trap: 30 }, { para: [5, 3], lean: 4, side: 5, trap: 25 }, { para: [8, 4], lean: 3, side: 5, trap: 40 }, { para: [3, 4], lean: 3, side: 5, trap: 15 }] }
  ],
}));
