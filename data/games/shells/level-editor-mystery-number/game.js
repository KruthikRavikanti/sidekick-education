// Level Editor: Mystery Number. Skill 6.EE.B.6-1. A letter stands for a number you do not know yet.
// The known slip: the letter as a label, 8 tickets. Here a picture block cannot run. The code needs how many.
Sidekick.game(Sidekick.shell({
  shell: "leveleditor",
  title: "Level Editor: Mystery Number",
  emoji: "🎟️",
  sky: "sunset",
  premise: "Every gate has a price, but nobody knows how many will come. Write code that works for any number.",
  outro: "A letter is a number that can change. It counts the things. It is not the things.",
  hint: "Pick a number for the letter, like 3. What would you do with it?",
  tag: "letter_as_object",
  rounds: [
    { code: "8 t", slip: "8 🎟️", v: "t", at: [1, 3, 4], story: "A ticket costs 8 coins. You buy t tickets.", real: "🎟️", made: "coins to pay", tray: "8 t 🎟️ +", hint: "3 tickets cost 8 and 8 and 8. So t tickets cost 8 times t." },
    { code: "s + 3", slip: "👦 + 3", v: "s", at: [4, 7, 9], story: "Sam is s years old. Mia is 3 years older.", real: "🕯️", made: "Mia's age", tray: "3 s 👦 + −", hint: "If Sam is 7, how old is Mia? Do that with s." },
    { code: "20 − c", slip: "20 − 👻", v: "c", at: [3, 8, 14], story: "You have 20 coins. A ghost takes c coins.", real: "🪙", made: "coins left", tray: "20 c 👻 − +", hint: "The letter c is how many coins the ghost takes." },
    { code: "g ÷ 4", slip: "💎 ÷ 4", v: "g", at: [4, 12, 20], story: "4 players share g gems. All get the same.", real: "💎", made: "gems each", tray: "4 g 💎 ÷ ×", hint: "12 gems for 4 players is 12 ÷ 4." },
    { alt: [
      { code: "6 b", slip: "6 📦", v: "b", at: [1, 3, 5], story: "Each box holds 6 keys. You find b boxes.", real: "📦", made: "keys in all", tray: "6 b 📦 + −" },
      { code: "p + 5", slip: "🍄 + 5", v: "p", at: [2, 6, 9], story: "A screen has p mushrooms and 5 springs.", real: "🍄", made: "things in all", tray: "5 p 🍄 + −" },
      { code: "30 − h", slip: "30 − ❤️", v: "h", at: [5, 10, 16], story: "The boss has 30 hearts. You take h away.", real: "❤️", made: "hearts left", tray: "30 h ❤️ − +" }
    ] }
  ],
}));
