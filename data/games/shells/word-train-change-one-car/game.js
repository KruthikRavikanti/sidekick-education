// Word Train: Change One Car. Skill RF.K.2-5.
// Changing one sound to make a new word: the train is loaded with a word and the child hears a new one that differs by one sound.
// The known slip: changing more of the word than the one sound that differs
Sidekick.game(Sidekick.shell({
  shell: "wordtrain",
  title: "Word Train: Change One Car",
  emoji: "🚂",
  premise: "The train spells a word. Change one car to make a new word!",
  outro: "Change one sound and you get a new word.",
  hint: "Say both words slowly. Which sound is not the same?",
  tag: "changes_the_whole_word",
  rounds: [
    { from: "cat", word: "hat", pic: "🎩", tiles: ["h", "m", "o", "p", "s", "u"], trap: "hop" },
    { from: "hat", word: "hot", pic: "🔥", tiles: ["o", "u", "i", "p", "n", "g"], trap: "hip" },
    { from: "pig", word: "pin", pic: "📍", tiles: ["n", "t", "a", "o", "d", "b"], trap: "pan" },
    { from: "bug", word: "bus", pic: "🚌", tiles: ["s", "n", "a", "i", "t", "d"], trap: "bat" },
    { alt: [{ from: "box", word: "fox", pic: "🦊", tiles: ["f", "s", "a", "i", "t", "n"], trap: "fan" }, { from: "bag", word: "bug", pic: "🐞", tiles: ["u", "i", "o", "n", "d", "t"], trap: "bun" }, { from: "dog", word: "log", pic: "🪵", tiles: ["l", "f", "h", "a", "i", "t"], trap: "lit" }, { from: "van", word: "can", pic: "🥫", tiles: ["c", "m", "p", "o", "u", "t"], trap: "cut" }] },
  ],
}));
