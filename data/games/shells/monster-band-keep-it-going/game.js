// Monster Band: Keep It Going. Skill GA-K-PAR.6.1-2. Go on with a repeating pattern of players, numbers and shapes, and make one.
// The known slip: adding anything that comes to mind.
Sidekick.game(Sidekick.shell({
  shell: "monsterband",
  title: "Monster Band: Keep It Going",
  emoji: "🎷",
  sky: "morning",
  premise: "The band stops in the middle of a song! Send the right players so the beat goes on.",
  outro: "To keep a pattern going, play the same piece again.",
  hint: "Find the piece that repeats. Then play it once more.",
  tag: "adds_random_items",
  rounds: [
    { keep: "btbtb", more: 2, trap: "bb" },
    { keep: "1221221", more: 2, trap: "12", hint: "One, two, two. One, two, two. One..." },
    { make: "bt", beats: 6, trap: "btbbtt", teach: 1, hint: "Try boom, ting. Then boom, ting again." },
    { keep: "osvosv", more: 2, trap: "ov" },
    { alt: [{ keep: "ttcttc", more: 2, trap: "ct" }, { keep: "311311", more: 2, trap: "11" }, { keep: "oosoos", more: 2, trap: "os" }] },
  ],
}));
