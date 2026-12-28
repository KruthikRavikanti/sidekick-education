// Stage Rig: One, Many or None. Skill 7.G.A.2-2. Some conditions fit one triangle, some fit many, some fit none.\n// The known slip: any three measures fix one triangle, so three angles give only one.
Sidekick.game(Sidekick.shell({
  shell: "trussrig",
  title: "Stage Rig: One, Many or None",
  emoji: "🎤",
  premise: "Every order for a truss is a riddle. Does it fit one truss, many, or none at all?",
  outro: "Three sides fix one triangle. Three angles fix a shape, but any size fits.",
  hint: "Hang one up. Then try to make one that is really different.",
  tag: "three_measures_fix_one_triangle",
  rounds: [
    { rig: "count", order: "sides", base: 5, bars: [3, 4], ask: "Order 1: bars of 5, 3 and 4. Hang up every different truss that fits.", hint: "Swing the tips together. Is there any other place where they meet?" },
    { rig: "count", order: "angles", angles: [50, 60], ask: "Order 2: corners of 50°, 60° and 70°. Hang up every different truss.", hint: "Drag the foot. The corners stay the same. Does the size?" },
    { rig: "count", order: "sides", base: 9, bars: [3, 4], ask: "Order 3: bars of 9, 3 and 4. Hang up every truss that fits.", hint: "Lay both short bars flat. Do they reach each other?" },
    { rig: "count", order: "two", base: 6, bars: [4], ask: "Order 4: a 6 and a 4. The third bar can be anything. Hang up all you find.", hint: "Swing the 4 and watch the dashed side change." },
    { alt: [
      { rig: "count", order: "angles", angles: [30, 60], ask: "Last order: corners of 30°, 60° and 90°. Hang up every different truss." },
      { rig: "count", order: "sides", base: 7, bars: [5, 6], ask: "Last order: bars of 7, 5 and 6. Hang up every different truss." },
      { rig: "count", order: "two", base: 5, bars: [5], ask: "Last order: a 5 and another 5. The third bar can be anything. Hang up all you find." }] }
  ],
}));
