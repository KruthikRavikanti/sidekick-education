// Marching Band: Every Rectangle. Skill 4.OA.B.4-1.
// The known slip: misses factor pairs.
Sidekick.game(Sidekick.shell({
  shell: "marchingband",
  title: "Marching Band: Every Rectangle",
  emoji: "📸",
  time: "spring",
  premise: "Photo day! Line the mice up in every full rectangle you can find. Keep the goose out!",
  outro: "Every full rectangle is a factor pair.",
  hint: "Try 1 row, then 2, then 3. Snap each full one.",
  tag: "misses_factor_pairs",
  rounds: [
    { photos: 12, start: 5, trap: [1] },
    { photos: 24, start: 5, trap: [3] },
    { photos: 16, start: 3, trap: [4], why: "A square counts too: 4 rows of 4." },
    { photos: 36, start: 5, trap: [1, 4], why: "Two are missing: 1 × 36 and 4 × 9." },
    { alt: [{ photos: 30, start: 4, trap: [5] }, { photos: 42, start: 4, trap: [3] }, { photos: 40, start: 3, trap: [1, 5], why: "Try 1 row and 5 rows." }] },
  ],
}));
