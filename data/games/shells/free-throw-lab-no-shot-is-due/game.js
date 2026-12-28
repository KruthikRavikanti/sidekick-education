// Free Throw Lab: No Shot Is Due. Skill 7.SP.C.6-2. Use a chance to predict many shots, and know that streaks change nothing.
// The known slip: after a streak, the other thing is "due".
Sidekick.game(Sidekick.shell({
  shell: "freethrow",
  title: "Free Throw Lab: No Shot Is Due",
  emoji: "🤖",
  premise: "Predict hundreds of shots from one little wheel. Then face a losing streak and keep your cool.",
  outro: "Chance times shots tells you what to expect. A streak never changes the next shot.",
  hints: ["The wheel says how many tenths go in.", "Did anything change on the wheel? If not, the chance is the same."],
  tag: "thinks_it_is_due",
  rounds: [
    { kind: "predict", p: 0.3, of: 500, name: "Rusty", ask: "The coach needs a guess. Rusty makes 0.3 of its shots. How many of 500 go in?" },
    { kind: "streak", p: 0.5, last: "00000", trap: 0.8, name: "Flip" },
    { kind: "predict", p: 0.8, of: 200, name: "Swish", ask: "Swish makes 0.8 of its shots. How many of 200 do you expect to go in?" },
    { kind: "streak", p: 0.7, last: "111111", trap: 0.3, name: "Bolt" },
    { alt: [
      { kind: "streak", p: 0.2, last: "0000000", trap: 0.7, name: "Clank" },
      { kind: "predict", p: 0.45, of: 200, step: 5, name: "Wobbles" },
      { kind: "predict", p: 0.6, of: 350, name: "Bolt" }
    ] }
  ],
}));
