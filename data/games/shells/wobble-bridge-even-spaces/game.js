// Wobble Bridge: Even Spaces. Skill 3.NF.A.2-1. Split 0 to 1 into b equal parts to find 1/b.
// The mistake: the first spaces are tiny and the last one is huge.
Sidekick.game(Sidekick.shell({
  shell: "wobblebridge",
  title: "Wobble Bridge: Even Spaces",
  emoji: "🐐",
  premise: "Goat wants to cross, but the bridge is wobbly. Flamingos can hold it up. Where should they stand?",
  outro: "Even spaces hold the bridge. One of 4 even spaces is one fourth.",
  hint: "Look for the widest space. Move a flamingo until all spaces look the same.",
  tag: "uneven_spaces",
  rounds: [
    { parts: 4, hint: "Try the middle first. Then the middle of each side." },
    { parts: 3, snack: true, hint: "Two flamingos make three spaces. The carrot is one space from 0." },
    { parts: 4, placed: 3, hint: "Look at the last space. Is it like the first one?" },
    { parts: 3, long: 12, hint: "12 steps for 3 spaces. How many steps does each space get?" },
    { alt: [
      { parts: 6, long: 18, hint: "18 steps for 6 spaces. How many steps does each space get?" },
      { parts: 5, placed: 0, tag: "counts_marks", hint: "Look at every space. Is one wider than the others?" },
      { parts: 8, asleep: [2, 4, 6], snack: true }
    ] }
  ],
  spares: [
    { parts: 6, squeezed: true, hint: "Start with the last one. Move it close to 1." },
    { parts: 8, asleep: [2, 4, 6], hint: "Each wide space needs one flamingo in its middle." },
    { parts: 5, placed: 4, hint: "Look at the last space. Is it like the first one?" },
    { parts: 4, placed: 0, tag: "counts_marks", hint: "Look at every space. Is one wider than the others?" },
    { parts: 4, long: 20, hint: "20 steps for 4 spaces. How many steps does each space get?" },
    { parts: 5, hint: "Four flamingos make five spaces. Make them all the same." },
    { parts: 2, hint: "One flamingo makes two spaces. Where is the middle?" },
    { parts: 5, snack: true, hint: "Four flamingos make five spaces. The carrot is one space from 0." },
    { parts: 2, snack: true, hint: "One flamingo makes two spaces. The carrot is one space from 0." },
    { parts: 4, squeezed: true, hint: "Start with the last one. Move it close to 1." },
    { parts: 5, squeezed: true, hint: "Start with the last one. Move it close to 1." },
    { parts: 6, asleep: [2, 4], hint: "Each wide space needs one flamingo in its middle." },
    { parts: 4, asleep: [2], hint: "Each wide space needs one flamingo in its middle." }
  ],
}));
