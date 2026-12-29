// The Giant's Shoe Shop: The Shoe Shrinker. Skill 2.MD.A.2-2. Why a smaller unit gives a bigger number. The known slip: a bigger unit gives a bigger number.
Sidekick.game(Sidekick.shell({
  shell: "giantshoes",
  title: "The Giant's Shoe Shop: The Shoe Shrinker",
  emoji: "🔍",
  premise: "A machine makes shoes bigger or smaller. How many will fit on the red carpet?",
  outro: "Smaller unit, bigger number. Bigger unit, smaller number.",
  hint: "Small shoes take little room, so more of them fit.",
  tag: "thinks_a_bigger_unit_gives_a_bigger_number",
  wall: "#2b4a72",
  rounds: [
    { shrink: 24, sizes: [12, 8, 6, 4, 3, 2, 1], from: 6, goal: 8 },
    { shrink: 24, sizes: [12, 8, 6, 4, 3, 2, 1], from: 4, goal: 3 },
    { shrink: 36, sizes: [36, 12, 1], names: ["yard", "foot", "inch"], from: 12, goal: "more", hide: true, teach: 1, hint: "Which unit is smaller than a foot?" },
    { shrink: 4, sizes: [12, 1, 0.3937], names: ["foot", "inch", "cm"], from: 1, goal: "more", hide: true, hint: "A cm is smaller than an inch." },
    { alt: [{ shrink: 24, sizes: [12, 8, 6, 4, 3, 2, 1], from: 6, goal: 12, hide: true }, { shrink: 24, sizes: [12, 8, 6, 4, 3, 2, 1], from: 3, goal: 3, hide: true }, { shrink: 24, sizes: [12, 8, 6, 4, 3, 2, 1], from: 8, goal: 6, hide: true }] }
  ],
}));
