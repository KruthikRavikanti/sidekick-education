// Blanket Bears: Tiny Shares. Skill 5.NF.B.7-1. 1/5 shared by 2 is 1/10, because every fifth holds 2 shares.
// The slip: taking the whole number away from the bottom, 1/5 ÷ 2 = 1/3.
Sidekick.game(Sidekick.shell({
  shell: "blanketbears",
  place: "camp",
  title: "Blanket Bears: Tiny Shares",
  emoji: "🧸",
  premise: "The cubs share the very last piece of the blanket. How small is one share?",
  outro: "Share a piece and the parts get smaller. The bottom number gets bigger.",
  hint: "Every piece of the blanket holds the same number of shares. Count them all.",
  tag: "takes_it_from_the_bottom",
  rounds: [
    { part: 4, cubs: 2, trap: 2, ask: "2 cubs share the last {1/4} of the blanket. Name one share." },
    { part: 6, cubs: 2, cut: 24, trap: 4, ask: "2 cubs share the golden {1/6}. Cut ONE cub's share." },
    { part: 3, tiny: 12, trap: 9, ask: "Cubs shared {1/3} of a blanket. Each got {1/12}. How many cubs?" },
    { part: 5, cubs: 3, trap: 2, ask: "3 cubs share the last {1/5}. Name one share." },
    { alt: [
      { part: 5, cubs: 2, trap: 3, ask: "2 cubs share the last {1/5}. Name one share." },
      { part: 7, cubs: 2, trap: 5, ask: "2 cubs share the last {1/7}. Name one share." },
      { part: 6, cubs: 3, trap: 3, ask: "3 cubs share the last {1/6}. Name one share." }
    ] }
  ],
  spares: [
    { part: 3, cubs: 2, trap: 1, ask: "2 cubs share the last {1/3}. Name one share." },
    { part: 8, cubs: 2, trap: 6, ask: "2 cubs share the last {1/8}. Name one share." },
    { part: 4, cubs: 2, cut: 16, trap: 2, ask: "2 cubs share the golden {1/4}. Cut ONE cub's share." },
    { part: 5, cubs: 3, cut: 30, trap: 2, ask: "3 cubs share the golden {1/5}. Cut ONE cub's share." },
    { part: 2, tiny: 10, trap: 8, ask: "Cubs shared {1/2} of a blanket. Each got {1/10}. How many cubs?" },
    { part: 4, tiny: 12, trap: 8, ask: "Cubs shared {1/4} of a blanket. Each got {1/12}. How many cubs?" }
  ],
}));
