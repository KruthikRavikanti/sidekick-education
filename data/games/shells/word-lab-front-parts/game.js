// Word Lab: Front Parts. Skill L.2.4-2.
// Prefixes change what a word means: a machine holds a root word and the child drags a front part onto it, and the new word does what it says.
// The known slip: picking a prefix without thinking about what it means
Sidekick.game(Sidekick.shell({
  shell: "wordlab",
  title: "Word Lab: Front Parts",
  emoji: "🏭",
  premise: "Click a part onto the front of the word. Run the machine, and the new word does what it says!",
  outro: "un means not, re means again, pre means before, mis means badly.",
  hint: "Look at what each front part means. Which one makes the meaning I asked for?",
  tag: "ignores_the_prefix",
  rounds: [
    { root: "lock", pre: ["re", "un", "pre"], means: "open what was locked", want: { pre: "un" }, trap: { pre: "re" } },
    { root: "read", pre: ["un", "re", "mis"], means: "read it again", want: { pre: "re" }, trap: { pre: "mis" } },
    { root: "heat", pre: ["re", "pre", "un"], means: "heat it before you bake", want: { pre: "pre" }, trap: { pre: "re" } },
    { root: "spell", pre: ["mis", "re", "un"], means: "spell it badly", want: { pre: "mis" }, trap: { pre: "re" } },
    { alt: [{ root: "tie", suf: ["er", "able"], pre: ["re", "un", "pre"], means: "undo the tie", want: { pre: "un" }, trap: { pre: "re" } }, { root: "fill", suf: ["er", "able"], pre: ["un", "mis", "re"], means: "fill it again", want: { pre: "re" }, trap: { pre: "un" } }, { root: "pay", suf: ["er", "able"], pre: ["pre", "re", "mis"], means: "pay before", want: { pre: "pre" }, trap: { pre: "re" } }, { root: "kind", suf: ["ly", "est"], pre: ["re", "un", "pre"], means: "not kind", want: { pre: "un" }, trap: { pre: "re" } }] },
  ],
}));
