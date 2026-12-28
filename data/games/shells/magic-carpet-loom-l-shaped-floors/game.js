// Magic Carpet Loom: L-Shaped Floors. Skill 3.MD.C.7-4. An L is two rectangles. The corner belongs to only one of them.
// The known slip: counts the overlapping part twice.
Sidekick.game(Sidekick.shell({
  shell: "carpetloom",
  title: "Magic Carpet Loom: L-Shaped Floors",
  emoji: "🏰",
  premise: "These cloud rooms are shaped like an L. Cover each floor with two carpets, with no double layer!",
  outro: "Cut an L into two rectangles. Count the corner only once!",
  hint: "The corner can lie under only one carpet.",
  tag: "counts_corner_twice",
  sky: "night",
  rounds: [
    { ell: [5, 6, 3, 2] },
    { ell: [6, 5, 2, 3], flip: "x", hint: "Two rectangles meet. Neither one lies on the other." },
    { ell: [7, 5, 3, 2], flip: "y", bare: true, hint: "Find how long the short side is. Then multiply each part." },
    { ell: [8, 6, 4, 3], flip: "xy", bare: true, hint: "6 × 4 and 3 × 4. Then add them." },
    { alt: [{ ell: [7, 6, 2, 3], bare: true }, { ell: [8, 5, 3, 2], flip: "x", bare: true }, { ell: [6, 7, 2, 4], flip: "y", bare: true }] },
  ],
}));
