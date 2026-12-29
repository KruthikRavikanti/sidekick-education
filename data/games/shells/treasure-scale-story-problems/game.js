// Treasure Scale: Story Problems. Skill 6.EE.B.7-3.
// Writing and solving an equation from a story: each round is a two-sentence story with one unknown, the scale shows it as x + 3 = 8, and the child solves it by taking the same off both sides.
// The known slip: adding the two numbers in the story instead of undoing
Sidekick.game(Sidekick.shell({
  shell: "scale",
  sky: "dusk",
  story: true,
  title: "Treasure Scale: Story Problems",
  emoji: "⚖️",
  premise: "A tiny story hides a number. Put the story on the scale and find it.",
  outro: "The chest is the number you do not know yet.",
  hint: "What does the story not tell you? That is the chest. Take the same off both sides until the chest is alone.",
  tag: "sets_up_backwards",
  rounds: [
    { boxes: 1, extra: 3, total: 8, trap: 11, show: "letter", ask: "Some coins and 3 more make 8. How many is some?" },
    { boxes: 1, extra: 6, total: 13, trap: 19, show: "letter", ask: "Ben had some coins. He found 6 more in his boot. Now he has 13." },
    { boxes: 2, extra: 2, total: 12, trap: 10, show: "letter", ask: "Two full chests and 2 loose coins make 12. How many in a chest?" },
    { boxes: 1, extra: 9, total: 14, trap: 9, show: "letter", ask: "Ana had some. A parrot gave her 9 more. Now she has 14." },
    { alt: [{ boxes: 1, extra: 7, total: 15, trap: 7, show: "letter", ask: "Some coins and 7 more make 15. How many is some?" }, { boxes: 2, extra: 4, total: 14, trap: 10, show: "letter", ask: "Two full chests and 4 loose coins make 14." }, { boxes: 1, extra: 5, total: 12, trap: 17, show: "letter", ask: "Sam had some. He fished up 5 more. Now he has 12." }, { boxes: 3, extra: 3, total: 18, trap: 15, show: "letter", ask: "Three full chests and 3 loose coins make 18." }, { boxes: 1, extra: 8, total: 17, trap: 8, show: "letter", ask: "Some coins and 8 more make 17. How many is some?" }] }
  ],
}));
