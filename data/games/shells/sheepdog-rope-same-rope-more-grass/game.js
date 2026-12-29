// Sheepdog Rope: Same Rope, More Grass. Skill 3.MD.D.8-3. One rope makes many pens, and they do not hold the same grass. And the other way round.
// The known slip: thinks the same perimeter means the same area.
Sidekick.game(Sidekick.shell({
  shell: "sheepdog",
  title: "Sheepdog Rope: Same Rope, More Grass",
  emoji: "🌿",
  premise: "One rope can make long pens and fat pens. Pull the wall and watch the grass change!",
  outro: "The same rope can hold a little grass or a lot.",
  hint: "Pull the wall slowly. Watch the rope and the grass numbers.",
  tag: "same_perimeter_same_area",
  sky: "noon",
  hats: ["🌻", "🎩", "🧢", "👑", "🎀", "🎓"],
  rounds: [
    { rope: 16, goal: 12, start: 7, trap: 1, hint: "Wide and low is not the only way. Pull it in a little." },
    { rope: 16, goal: "most", start: 1, trap: 2, hint: "Try them all. Which one looks like a square?" },
    { rope: 20, goal: "least", start: 5, trap: 4, hint: "Make it as thin as it can be." },
    { grass: 12, goal: "short", start: 12, trap: 2, hint: "12 is 1 × 12, 2 × 6 and 3 × 4. Which needs least rope?" },
    { alt: [{ rope: 20, goal: 21, start: 1, trap: 5 }, { rope: 24, goal: "most", start: 1, trap: 4 }, { grass: 16, goal: "short", start: 16, trap: 2 }] },
  ],
}));
