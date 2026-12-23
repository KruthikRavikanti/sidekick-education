// Gift Wrap: The Faces You Cannot See. Skill 7.G.B.6-3.
// Surface area of a prism with the hidden faces counted: the folded box shows three faces and the child has to buy paper for their three twins as well.
// The known slip: counting only the three faces that can be seen, which is half the paper
Sidekick.game(Sidekick.shell({
  shell: "giftwrap",
  title: "Gift Wrap: The Faces You Cannot See",
  emoji: "🎁",
  premise: "You can see three faces of the box. But the back, the bottom and the far side need paper too!",
  outro: "Every face has a twin on the other side. 3 pairs make 6 faces.",
  hint: "You can see 3 faces. Each one has a twin you cannot see.",
  tag: "misses_faces",
  rounds: [
    { box: [2, 2, 2], trap: 12 },
    { box: [4, 2, 1], trap: 14 },
    { box: [3, 2, 2], trap: 16 },
    { box: [5, 3, 2], trap: 31 },
    { alt: [{ box: [4, 3, 1], trap: 19 }, { box: [3, 3, 1], trap: 15 }, { box: [5, 2, 2], trap: 24 }, { box: [4, 4, 2], trap: 32 }, { box: [6, 2, 1], trap: 20 }] }
  ],
}));
