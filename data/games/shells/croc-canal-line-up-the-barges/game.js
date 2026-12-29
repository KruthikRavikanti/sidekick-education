// Croc Canal: Line Up the Barges. Skill 4.NBT.A.2-2. Compare multi-digit numbers using place value.
// The known slip: comparing the first digits (9 and 1) without counting how many digits there are.
Sidekick.game(Sidekick.shell({
  shell: "crocgate",
  title: "Croc Canal: Line Up the Barges",
  emoji: "🌙",
  premise: "Two long barges glide in at night. Push them to the wall so the places line up. Then feed Pickle!",
  outro: "Line up the ones first. More places is more. If they tie, read from the left.",
  place: "night",
  hint: "Push both barges to the wall. Then read the posts from the left.",
  tag: "compares_first_digits_only",
  rounds: [
    { kind: "barge", a: 98765, b: 123456, ask: "9 is more than 1. So is the top barge bigger? Line them up!" },
    { kind: "barge", a: 45610, b: 45160, ask: "Same crates, another order! Which barge has more?" },
    { kind: "barge", a: 10234, b: 9876, ask: "One barge is short but starts with a 9. Do not be fooled!" },
    { kind: "barge", a: 604210, b: 604210, ask: "Two captains both say: mine is bigger! Who is right?" },
    { alt: [
      { kind: "barge", a: 89999, b: 100000, ask: "Last barges of the night. Which one has more fish?" },
      { kind: "barge", a: 712350, b: 98700, ask: "Last barges of the night. Which one has more fish?" },
      { kind: "barge", a: 56708, b: 56780, ask: "Last barges of the night. Which one has more fish?" }
    ] }
  ],
}));
