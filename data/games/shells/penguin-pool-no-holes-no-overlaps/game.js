// Penguin Pool: No Holes, No Overlaps. Skill 3.MD.C.5-2. Cover a figure with unit squares.
// The known slip: overlapping is fine.
Sidekick.game(Sidekick.shell({
  shell: "penguinpool",
  title: "Penguin Pool: No Holes, No Overlaps",
  emoji: "💦",
  premise: "Somebody threw the tiles in a hurry! Slide them until the pool holds water.",
  outro: "Squares that touch, with no holes and no overlaps, tell the area.",
  hint: "Look for a tile that lies on another one. Slide it to a hole.",
  tag: "overlapping_is_fine",
  sky: "sunset",
  rounds: [
    { cover: "111/111", tiles: [[0, 0], [0.5, 0], [2, 0], [0, 1], [1, 1], null], story: "Pip laid tiles with closed eyes. Fix the floor!" },
    { cover: "1111/1100", tiles: [[0, 0], [1, 0], [1.5, 0], [3, 0], [0, 1], [0.5, 1]], story: "The wind moved the tiles. Fix the floor!" },
    { cover: "111/111", tiles: [[0, 0], [1, 0], [2, 0], [0, 1], [0.5, 1], [1.5, 1], [2, 1]], story: "7 tiles, but some overlap. Take one off and fix it!" },
    { cover: "110/111/011", tiles: [[0, 0], [1, 0.5], [0, 1], [1, 1.5], [2, 1], null, null], story: "A zigzag pool for sliding. Cover it!" },
    { alt: [{ cover: "1111/1111", tiles: [[0, 0], [1, 0], [2, 0], [2.5, 0], [0, 1], [0.5, 1], null, null], story: "The seals danced on the tiles. Fix the floor!" }, { cover: "111/100/111", tiles: [[0, 0], [0.5, 0], [2, 0], [0, 1], [0, 1.5], null, null], story: "A pool like the letter C. Cover it!" }, { cover: "0110/1111", tiles: [[1, 0], [1.5, 0], [0, 1], [1, 1], [1.5, 1], null, null], story: "7 tiles for 6 squares? Keep only what fits!" }] },
  ],
}));
