// The Giant's Shoe Shop: Same Boot, Two Numbers. Skill 2.MD.A.2-1. Measure one thing in two units. The known slip: thinking the thing itself changed.
Sidekick.game(Sidekick.shell({
  shell: "giantshoes",
  title: "The Giant's Shoe Shop: Same Boot, Two Numbers",
  emoji: "🥾",
  premise: "One boot, two ways to measure. Did the boot grow? Lay the pieces and find out!",
  outro: "2 feet and 24 inches can be the same boot. Only the unit changed.",
  hint: "Both rows must start at the heel and end at the toe.",
  tag: "thinks_the_object_changed",
  wall: "#6b2f45",
  rounds: [
    { two: [2, "feet", "inches"] },
    { two: [3, "yards", "feet"], thing: "lace", hint: "Both rows must start and end at the same place." },
    { two: [1, "feet", "inches"], thing: "sock", hint: "Both rows must start and end at the same place." },
    { two: [4, "yards", "feet"], thing: "lace", given: true, hint: "One yard is 3 feet. Lay 3 feet for every yard." },
    { alt: [{ two: [3, "feet", "inches"], given: true }, { two: [5, "yards", "feet"], thing: "sock" }, { two: [2, "yards", "feet"], thing: "boot" }] }
  ],
}));
