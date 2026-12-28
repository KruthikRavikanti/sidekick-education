// Word Train: Load the Letters. Skill RF.1.3-2.
// Spelling regular one-syllable words sound by sound: the child hears a word, sees its picture, and loads one letter tile per car from first sound to last.
// The known slip: getting the first letter right and guessing the rest
Sidekick.game(Sidekick.shell({
  shell: "wordtrain",
  title: "Word Train: Load the Letters",
  emoji: "🐸",
  premise: "Say what you see. Load its letters onto the train, first to last!",
  outro: "Every sound in the word gets a letter, in order.",
  hint: "Say the word slowly. What sound comes first? In the middle? Last?",
  tag: "guesses_from_the_first_letter",
  rounds: [
    { word: "pig", pic: "🐷", tiles: ["p", "i", "g", "a", "n", "t"], trap: "pan" },
    { word: "bus", pic: "🚌", tiles: ["b", "u", "s", "a", "t", "g"], trap: "bat" },
    { word: "frog", pic: "🐸", tiles: ["f", "r", "o", "g", "a", "l"], trap: "flag" },
    { word: "duck", pic: "🦆", tiles: ["d", "u", "c", "k", "o", "g"], trap: "dock" },
    { alt: [{ word: "crab", pic: "🦀", tiles: ["c", "r", "a", "b", "l", "u"], trap: "club" }, { word: "tent", pic: "⛺", tiles: ["t", "e", "n", "a", "s", "k"], trap: "tank" }, { word: "star", pic: "⭐", tiles: ["s", "t", "a", "r", "o", "p"], trap: "stop" }, { word: "bell", pic: "🔔", tiles: ["b", "e", "l", "a", "t", "u"], trap: "ball" }] },
  ],
}));
