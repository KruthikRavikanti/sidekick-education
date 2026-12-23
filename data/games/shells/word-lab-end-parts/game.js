// Word Lab: End Parts. Skill L.3.4-2.
// Suffixes and prefixes together: the child snaps an end part, and later a front part too, onto a root word to build the word a creature asks for by meaning.
// The known slip: using only one of the parts the meaning needs
Sidekick.game(Sidekick.shell({
  shell: "wordlab",
  title: "Word Lab: End Parts",
  emoji: "🐼",
  premise: "Now the machine has parts for the end of the word too! Build the word that fits.",
  outro: "ful means full of, less means without, er means a person who.",
  hint: "Say the word with each end part. Which one means what I asked for?",
  tag: "ignores_the_affix",
  rounds: [
    { root: "care", suf: ["ful", "less", "er"], means: "without care", want: { suf: "less" }, trap: { suf: "ful" } },
    { root: "help", suf: ["less", "ful", "er"], means: "full of help", want: { suf: "ful" }, trap: { suf: "less" } },
    { root: "teach", suf: ["able", "er", "less"], means: "a person who teaches", want: { suf: "er" }, trap: { suf: "able" } },
    { root: "help", pre: ["un", "re"], suf: ["ful", "less"], means: "not full of help", want: { pre: "un", suf: "ful" }, trap: { suf: "less" } },
    { alt: [{ root: "wash", pre: ["un", "re"], suf: ["able", "er"], means: "not able to be washed", want: { pre: "un", suf: "able" }, trap: { suf: "able" } }, { root: "kind", pre: ["un", "re"], suf: ["ly", "est"], means: "in a way that is not kind", want: { pre: "un", suf: "ly" }, trap: { suf: "ly" } }, { root: "break", pre: ["un", "re"], suf: ["able", "er"], means: "not able to be broken", want: { pre: "un", suf: "able" }, trap: { suf: "able" } }] },
  ],
}));
