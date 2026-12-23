// Zip Line Rescue: The Missing Side. Skill 8.G.B.7-1.
// Finding a leg of a right triangle: the rope (the longest side) and one leg are known and the child dials the other leg.
// The known slip: adding when finding a leg, so a rope of 5 and a tower of 3 give 8
Sidekick.game(Sidekick.shell({
  shell: "zip",
  title: "Zip Line Rescue: The Missing Side",
  emoji: "🪢",
  premise: "The rope is cut already. Work out how far away the pad goes, or how tall the tower is.",
  outro: "Rope × rope, take away the side you know × itself. That leaves the other side × itself.",
  hint: "The rope is the longest side. Square it, then take away the square you know.",
  tag: "adds_when_finding_a_leg",
  rounds: [
    { tower: 3, rope: 5, trap: 8 },
    { far: 8, rope: 10, trap: 18 },
    { tower: 5, rope: 13, trap: 18 },
    { far: 12, rope: 13, trap: 25 },
    { alt: [{ tower: 6, rope: 10, trap: 16 }, { far: 9, rope: 15, trap: 24 }, { tower: 8, rope: 17, trap: 25 }, { far: 12, rope: 15, trap: 27 }] }
  ],
}));
