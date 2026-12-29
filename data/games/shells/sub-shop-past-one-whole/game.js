// Sub Shop: Past One Whole. Skill 3.NF.A.2-3.
// Fractions greater than 1 on a number line: orders come as 5/4, 6/4, 9/4 of a meter on a ruler marked in fourths, so the child counts quarter steps past the 1.
// The known slip: thinking fractions are always less than 1
Sidekick.game(Sidekick.shell({
  shell: "deli",
  title: "Sub Shop: Past One Whole",
  emoji: "🥖",
  premise: "These customers are hungry. They want more than one whole meter of sub, in quarter steps.",
  outro: "Fractions keep going past 1. Five fourths is one whole and one more fourth.",
  hint: "Count the small steps from 0. Four of them make one whole. Keep counting past it.",
  tag: "fractions_stop_at_one",
  unit: "meter",
  max: 4,
  step: 0.25,
  rounds: [
    { length: 1.25, from: 0, step: 0.25, unit: "meter", trap: 1, ask: "Cut me {5/4} of a meter. Count 5 small steps.", win: "Perfect cut! {5/4} is 1 whole and {1/4} more.", why: "That stops at 1 whole, which is only 4 fourths. {5/4} is one more step." },
    { length: 1.5, from: 0, step: 0.25, unit: "meter", trap: 1, ask: "Cut me {6/4} of a meter. Count 6 small steps.", win: "Perfect cut! {6/4} is 1 whole and {2/4} more." },
    { length: 1.75, from: 0, step: 0.25, unit: "meter", trap: 0.75, ask: "Cut me {7/4} of a meter.", win: "Perfect cut! {7/4} is 1 whole and {3/4} more." },
    { length: 2.25, from: 0, step: 0.25, unit: "meter", trap: 2, ask: "Cut me {9/4} of a meter.", win: "Perfect cut! {9/4} is 2 wholes and {1/4} more." },
    { alt: [{ length: 2.5, from: 0, step: 0.25, unit: "meter", trap: 2, ask: "Cut me {10/4} of a meter." }, { length: 1.25, from: 0, step: 0.25, unit: "meter", trap: 0.25, ask: "Cut me {5/4} of a meter." }, { length: 2.75, from: 0, step: 0.25, unit: "meter", trap: 2, ask: "Cut me {11/4} of a meter." }, { length: 1.75, from: 0, step: 0.25, unit: "meter", trap: 1, ask: "Cut me {7/4} of a meter." }, { length: 2.25, from: 0, step: 0.25, unit: "meter", trap: 1.25, ask: "Cut me {9/4} of a meter." }] }
  ],
}));
