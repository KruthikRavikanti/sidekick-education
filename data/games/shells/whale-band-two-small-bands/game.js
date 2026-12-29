// Whale Band: Two Small Bands. Skill 3.OA.B.5-3. The distributive property, 8 × 7 = 8 × 5 + 8 × 2.
// The known slip: multiplying only one of the parts.
Sidekick.game(Sidekick.shell({
  shell: "whaleband",
  title: "Whale Band: Two Small Bands",
  emoji: "🎺",
  premise: "One big band on the left. Two small bands on the right must pull just as hard together!",
  outro: "8 × 7 is 8 × 5 and 8 × 2 together.",
  hint: "Break the far place into two smaller ones: 7 is 5 and 2.",
  tag: "multiplies_only_one_part",
  sky: "dusk",
  rounds: [
    { left: [[4, 6]], right: [[4, 5], [4, 0]], story: "4 frogs on 6. Two bands of 4 must match them!" },
    { left: [[8, 7]], right: [[8, 5], [8, 0]], story: "8 × 7 is hard. 8 × 5 is easy! How much more?" },
    { left: [[6, 9]], right: [[6, 0], [6, 0]], story: "6 frogs on 9! Find places for both small bands." },
    { left: [[7, 9]], right: [[7, 2], [7, 0]], story: "The first band wants to stay on 2. And the other?" },
    { alt: [{ left: [[7, 8]], right: [[7, 0], [7, 0]], story: "7 frogs on 8! Find places for both small bands." }, { left: [[9, 7]], right: [[9, 0], [9, 0]], story: "9 frogs on 7! Find places for both small bands." }, { left: [[6, 8]], right: [[6, 0], [6, 0]], story: "6 frogs on 8! Find places for both small bands." }] },
  ],
}));
