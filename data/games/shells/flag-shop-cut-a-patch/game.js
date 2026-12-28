// Flag Shop: Cut a Patch. Skill 5.NF.B.4-3. The area of a rectangle with fraction sides, on a mat of 1 square foot.
// The known slip: adding the sides, which makes a patch bigger than the whole mat.
Sidekick.game(Sidekick.shell({
  shell: "flagshop",
  title: "Flag Shop: Cut a Patch",
  emoji: "✂️",
  premise: "The mat is 1 square foot. Cut a patch. Then lay its tiles on the strip. How big is it?",
  outro: "Area is one side times the other side. Fractions work the same way.",
  hints: ["How many tiles make the whole mat? How many are in your patch?", "Count the pink tiles. Put that many on the strip."],
  tag: "adds_the_sides",
  sky: 1,
  rounds: [
    { kind: "patch", a: [1, 2], b: [3, 4], unit: "foot", ask: "A mouse wants a blanket, {1/2} foot by {3/4} foot. How big is it?" },
    { kind: "patch", a: [2, 3], b: [2, 5], unit: "meter", ask: "The king ripped his pants! Patch: {2/3} meter by {2/5} meter. How big?" },
    { kind: "patch", a: [1, 3], b: [1, 2], unit: "yard", ask: "An ant wants a rug, {1/3} yard by {1/2} yard. How big is it?" },
    { kind: "patch", a: [3, 4], b: [3, 4], unit: "foot", ask: "A cape for a pigeon! Every side is {3/4} foot. How big is it?" },
    { alt: [{ kind: "patch", a: [2, 3], b: [3, 4], unit: "foot", ask: "A towel for a duck: {2/3} foot by {3/4} foot. How big is it?" }, { kind: "patch", a: [3, 5], b: [1, 2], unit: "meter", ask: "A beach mat for a crab: {3/5} meter by {1/2} meter. How big is it?" }, { kind: "patch", a: [5, 6], b: [1, 2], unit: "yard", ask: "A scarf for a snake: {5/6} yard by {1/2} yard. How big is it?" }] }
  ],
}));
