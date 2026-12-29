// Snail Trail: Find the Leaf. Skill 4.NF.C.6-2.
// Decimals on a number line: tenths are big stones, hundredths are tiny pebbles inside one stone.
// Taking tenths for hundredths (0.3 placed at 0.03) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "snail",
  title: "Snail Trail: Find the Leaf",
  emoji: "🐌",
  premise: "A leaf hides on the path! Pull the snail's nose to the right spot. Boing!",
  outro: "The first digit counts tenths. The next digit counts hundredths.",
  hint: "The first digit after the point counts stones. The next digit counts pebbles.",
  tag: "mixes_tenths_and_hundredths",
  rounds: [
    { go: 0.3, trap: 0.03 },
    { go: 0.7, trap: 0.07 },
    { go: 0.25, trap: 0.52 },
    { go: 0.62, trap: 0.26 },
    { alt: [{ go: 0.45, trap: 0.54 }, { go: 0.08, trap: 0.8 }, { go: 0.91, trap: 0.19 }, { go: 0.36, trap: 0.63 }, { go: 0.04, trap: 0.4 }] },
  ],
}));
