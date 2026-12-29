// Penguin Pool: Say the Square. Skill 3.MD.C.6-2. Areas in square cm, m, in, ft.
// The known slip: writing 12 feet, not 12 square feet.
Sidekick.game(Sidekick.shell({
  shell: "penguinpool",
  title: "Penguin Pool: Say the Square",
  emoji: "🪧",
  premise: "Every floor needs a sign. Lay the tiles, then hang the number and the right words!",
  outro: "Area is counted in square units: square feet, square meters.",
  hint: "Look at the side of one tile. Then remember: it is a square.",
  tag: "area_in_plain_units",
  sky: "pink",
  rounds: [
    { unit: "feet", size: [3, 4], thing: "rug", plates: ["feet", "square", "inches"], story: "The captain bought a rug. What is its area?" },
    { unit: "centimeters", size: [4, 5], thing: "swim card", plates: ["square", "centimeters", "feet"], story: "Pip got a swim card. What is its area?" },
    { unit: "meters", size: [2, 5], thing: "deck", plates: ["inches", "meters", "square"], story: "Where will 10 beach chairs stand? Find the area!" },
    { unit: "inches", size: [3, 5], thing: "cookie tray", plates: ["meters", "square", "inches"], story: "Fish cookies! What is the area of the tray?" },
    { alt: [{ unit: "feet", size: [2, 6], thing: "slide mat", plates: ["meters", "square", "feet"], story: "No more bumps! What is the area of the mat?" }, { unit: "meters", size: [3, 6], thing: "ice rink", plates: ["square", "inches", "meters"], story: "Skating tonight! What is the area of the rink?" }, { unit: "centimeters", size: [3, 3], thing: "stamp", plates: ["feet", "centimeters", "square"], story: "A letter to grandma! What is the area of the stamp?" }] },
  ],
}));
