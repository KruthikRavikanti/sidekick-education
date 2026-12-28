// Loop Station: Peel the Tails. Skill 8.NS.A.1-2. Slide a copy of the decimal by one loop, take the first copy away, and the endless tails cancel.
// The known slip: thinking a repeating decimal is irrational, or writing 0.2727... as 27/100.
Sidekick.game(Sidekick.shell({
  shell: "loopstation",
  title: "Loop Station: Peel the Tails",
  emoji: "💿",
  premise: "This decimal goes on forever. Slide a copy of it, peel off the endless tails, and fit it into one fraction.",
  outro: "Every decimal that loops is a fraction, so it is rational.",
  hints: ["Slide until the digits after the point are the same on both tapes.", "After you take 1 copy from 100 copies, 99 copies are left."],
  tag: "repeating_decimal_over_100",
  rounds: [
    { kind: "peel", loop: "3", tiles: ["10", "3", "9", "1"], top: "3", bottom: "9", low: "1/3", trap: ["3", "10"], ask: "The label is too small for 0.333… Turn it into a fraction." },
    { kind: "peel", loop: "27", tiles: ["27", "100", "2", "99"], top: "27", bottom: "99", low: "3/11", trap: ["27", "100"], ask: "This tape will not stop: 0.2727… Turn it into a fraction." },
    { kind: "peel", loop: "135", tiles: ["1000", "135", "999", "99"], top: "135", bottom: "999", low: "5/37", trap: ["135", "1000"], ask: "A three note loop: 0.135135… Turn it into a fraction." },
    { kind: "peel", pre: "1", loop: "6", tiles: ["1.5", "10", "16", "9"], top: "1.5", bottom: "9", low: "1/6", trap: ["1.5", "10"], ask: "One odd note, then a loop: 0.1666… Turn it into a fraction." },
    { alt: [{ kind: "peel", loop: "63", tiles: ["100", "99", "63", "6"], top: "63", bottom: "99", low: "7/11", trap: ["63", "100"], ask: "Last tape on the shelf: 0.6363… Turn it into a fraction." }, { kind: "peel", loop: "18", tiles: ["18", "9", "100", "99"], top: "18", bottom: "99", low: "2/11", trap: ["18", "100"], ask: "Last tape on the shelf: 0.1818… Turn it into a fraction." }, { kind: "peel", loop: "5", tiles: ["9", "50", "5", "10"], top: "5", bottom: "9", trap: ["5", "10"], ask: "Last tape on the shelf: 0.555… Turn it into a fraction." }] }
  ],
}));
