// Shrink Ray: Slab, Strip, Crumb. Skill 5.NBT.A.1-2. A digit is worth 1/10 of the same digit one place to its left.
// The known slip: thinking tenths are 10 times bigger than ones.
Sidekick.game(Sidekick.shell({
  shell: "shrinkray", sky: "coral",
  title: "Shrink Ray: Slab, Strip, Crumb",
  emoji: "🔭",
  premise: "A slab of fudge, a thin strip, a tiny crumb. Pick the lens that makes just the right bite!",
  outro: "Each place is worth 1 tenth of the place on its left.",
  hint: "Should the bite get smaller or bigger? Look at the two plates.",
  tag: "tenths_seem_bigger",
  rounds: [
    { fudge: 3, at: 0, want: -1 },
    { fudge: 6, at: -1, want: -2 },
    { fudge: 4, at: -2, want: -1, hint: "10 crumbs make 1 strip." },
    { fudge: 5, at: 0, want: -2, trap: -1, hint: "A tenth of a tenth. That takes two lenses." },
    { alt: [{ fudge: 2, at: 0, want: -2, trap: -1 }, { fudge: 6, at: -2, want: 0, trap: 1 }, { fudge: 4, at: 0, want: -2, trap: -1 }] },
  ],
}));
