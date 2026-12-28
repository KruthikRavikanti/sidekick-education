// Parrot and the Crew: Write It Down. Skill 3.OA.A.2-3. Deal the coins for real, then write the division sentence for the picture.
// The known slip: the small number first, 5 ÷ 30. The ship plays it out: 5 coins for 30 grumpy pirates.
Sidekick.game(Sidekick.shell({
  shell: "piratecrew",
  title: "Parrot and the Crew: Write It Down",
  emoji: "🦜",
  premise: "Deal gold coins to the crew. Then write what you did, and the parrot reads it out loud!",
  outro: "All the coins go first. Then who shares them. Then how many each.",
  hint: "Which number is ALL the coins? It goes in the first place.",
  tag: "dividend_and_divisor_swapped",
  sea: "noon",
  rounds: [
    { write: [12, 4] },
    { write: [30, 5] },
    { write: [18, 6], bag: true, hint: "All the coins go first. Then how many in each bag." },
    { write: [16, 2] },
    { alt: [{ write: [24, 8] }, { write: [28, 7], bag: true }, { write: [42, 6] }, { write: [32, 8], bag: true }] }
  ],
}));
