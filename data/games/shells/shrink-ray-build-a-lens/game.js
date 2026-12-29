// Shrink Ray: Build a Lens. Skill 5.NF.B.5-2. Times 3/4 is smaller, times 4/4 is the same, times 5/4 is bigger.
// The known slip: surprise that 1/2 x 8 is less than 8.
Sidekick.game(Sidekick.shell({
  shell: "shrinkray", sky: "grape",
  title: "Shrink Ray: Build a Lens",
  emoji: "🔭",
  premise: "Smaller, bigger or just the same? Fill a lens with slices and make every wish come true!",
  outro: "Times less than 1 makes it smaller. Times 1 keeps it the same.",
  hint: "A full lens is times 1. Then nothing changes.",
  tag: "half_times_eight_is_bigger",
  rounds: [
    { slices: 4, want: ['less', 'more'], size: 8 },
    { slices: 3, want: ['more', 'same', 'less'], size: 9 },
    { slices: 5, want: ['same', 'less', 'more'], size: 20 },
    { slices: 8, want: ['less', 'more', 'less'], size: 16 },
    { alt: [{ slices: 6, want: ['more', 'less', 'same'], size: 12 }, { slices: 4, want: ['same', 'more', 'less'], size: 20 }, { slices: 5, want: ['less', 'same', 'more'], size: 30 }] },
  ],
}));
