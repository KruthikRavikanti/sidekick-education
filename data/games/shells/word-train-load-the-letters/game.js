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
    { word: "pig", pic: "🐷", tiles: ["a", "g", "n", "p", "i", "t"], trap: "pan" },
    { word: "bus", pic: "🚌", tiles: ["s", "a", "b", "t", "u", "g"], trap: "bat" },
    { word: "frog", pic: "🐸", tiles: ["g", "l", "r", "a", "f", "o"], trap: "flag" },
    { word: "duck", pic: "🦆", tiles: ["c", "o", "d", "g", "u", "k"], trap: "dock" },
    { alt: [{ word: "crab", pic: "🦀", tiles: ["b", "l", "c", "u", "a", "r"], trap: "club" }, { word: "tent", pic: "⛺", tiles: ["n", "a", "t", "k", "e", "s"], trap: "tank" }, { word: "star", pic: "⭐", tiles: ["r", "o", "s", "a", "p", "t"], trap: "stop" }, { word: "bell", pic: "🔔", tiles: ["l", "a", "b", "u", "e", "t"], trap: "ball" }] },
  ],
}));
