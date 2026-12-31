// Definitely Human: Both Go Down. Skill 8.SP.A.1-2. Positive, negative, none, linear or not, strong or weak.
// The mistake: naming the association by the second change alone. "It goes down" is not negative when both go down.
Sidekick.game(Sidekick.shell({
  shell: "definitelyhuman",
  title: "Definitely Human: Both Go Down",
  emoji: "🧣",
  premise: "This alien has an automatic face. String the right belts, or it does the opposite of every human.",
  outro: "Same way is positive, even when both go down. Opposite ways is negative. A bend is nonlinear.",
  hint: "Watch both things change. Do they go the same way, or opposite ways?",
  tag: "names_it_by_the_second_change",
  rounds: [
    { kind: "belt", x: "humidity", from: 90, to: 20, parts: [["hair", "positive"]] },
    { kind: "belt", x: "temperature", from: 30, to: 0, parts: [["scarf", "negative"], ["tongue", "positive"]] },
    { kind: "belt", x: "coffee", from: 0, to: 8, parts: [["eyes", "positive", "loose"], ["smile", "nonlinear"]], tag: "weak_is_not_none", hint: "A loose cloud can still climb. And one of them turns round halfway." },
    { kind: "belt", x: "sleep", from: 10, to: 2, parts: [["bags", "negative"], ["ears", "none"]], hint: "Less sleep: do the bags shrink or grow? Do ears care at all?" },
    { alt: [
      { kind: "belt", x: "gel", from: 12, to: 0, parts: [["hair", "nonlinear"], ["stache", "positive"]] },
      { kind: "belt", x: "cap", from: 10, to: 0, parts: [["hair", "negative", "loose"], ["ears", "positive"]] },
      { kind: "belt", x: "lunch", from: 5, to: 0, parts: [["stache", "none"], ["tongue", "negative", "loose"]] }
    ] }
  ],
  spares: [
    { kind: "belt", x: "sleep", from: 9, to: 3, parts: [["smile", "positive"]] },
    { kind: "belt", x: "light", from: 100, to: 10, parts: [["eyes", "negative"]] },
    { kind: "belt", x: "temperature", from: 25, to: 5, parts: [["nose", "negative"], ["stache", "none"]] },
    { kind: "belt", x: "humidity", from: 80, to: 30, parts: [["stache", "positive", "loose"], ["ears", "none"]] },
    { kind: "belt", x: "sleep", from: 1, to: 9, parts: [["bags", "negative", "loose"], ["ears", "none"]], tag: "weak_is_not_none" },
    { kind: "belt", x: "temperature", from: 5, to: 35, parts: [["tongue", "positive", "loose"], ["scarf", "negative"]], tag: "weak_is_not_none" }
  ]
}));
