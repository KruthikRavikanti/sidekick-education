// Stained Glass: Equal Area Mosaic. Skill 3.G.A.2-1. Partition a shape into parts with equal area.
// The known slip: equal parts must be the same shape.
Sidekick.game(Sidekick.shell({
  shell: "stainedglass",
  title: "Stained Glass: Equal Area Mosaic",
  emoji: "🧩",
  premise: "Every color gets the same area of glass. The parts may be long, bent or zigzag!",
  outro: "Parts with equal area do not need the same shape.",
  hint: "Count the little panes. Every color needs the same number.",
  tag: "equal_parts_need_the_same_shape",
  hall: "forest",
  rounds: [
    { mosaic: "AAbb/ccdd", slip: "AAbb/cccd" },
    { mosaic: "AAbb/Acbb/Accc", slip: "AAbb/Acbb/Abcc" },
    { mosaic: "AAbbccdd", slip: "AAbcccdd", shape: "tri" },
    { mosaic: "Abbccd/Aeeffd", slip: "Abbbcd/Aeeffd" },
    { alt: [{ mosaic: "AAbb/cAAb/cccb", slip: "AAbb/cAAb/cccc" }, { mosaic: "AABB/cABd/ccdd", slip: "AABB/cABd/cccd" }, { mosaic: "AAAb/cddb/ccdb", slip: "AAAb/cdbb/ccdb" }] },
  ],
}));
