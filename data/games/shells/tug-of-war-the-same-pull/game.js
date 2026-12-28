// Tug of War: The Same Pull. Skill 1.OA.D.7-1. The = sign means the same amount on both sides.
// The known slip: = means "the answer comes next".
Sidekick.game(Sidekick.shell({
  shell: "tugwar",
  title: "Tug of War: The Same Pull",
  emoji: "🐶",
  sky: "park",
  premise: "Very long dogs, one rope and a bubble bath. Make both sides pull the same, or somebody gets wet!",
  outro: "The = sign means both sides are the same amount.",
  hint: "Count the stripes on the left. Your side needs just as many.",
  tag: "equals_means_answer_next",
  rounds: [
    { kind: "same", left: "5", bench: [5, 6, 3, 2, 4], trap: 6, ask: "Mango pulls 5 all by himself. Make your side pull the same!" },
    { kind: "same", left: "3 + 2", start: "3", bench: [5, 2, 4, 6, 1], trap: 8, ask: "Two dogs pull 3 + 2. Your 3 needs a friend!" },
    { kind: "same", left: "7", bench: [4, 8, 3, 5, 2], trap: 8, ask: "One dog pulls 7. No other 7 is here. Now what?" },
    { kind: "same", left: "8", bench: [9, 3, 8, 2, 1], trap: 9, ask: "This one pulls 8. Who can keep the rope still?" },
    { alt: [
      { kind: "same", left: "5 + 2", start: "2", bench: [7, 5, 3, 1, 6], trap: 9, ask: "They pull 5 + 2. Your 2 needs help!" },
      { kind: "same", left: "4 + 3", start: "3", bench: [7, 1, 4, 2, 6], trap: 10, ask: "They pull 4 + 3. Your 3 needs help!" },
      { kind: "same", left: "9", bench: [10, 4, 6, 5, 2], trap: 10, ask: "One huge dog pulls 9. Keep the rope still!" }
    ] }
  ],
}));
