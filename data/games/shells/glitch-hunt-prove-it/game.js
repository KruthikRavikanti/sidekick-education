// Glitch Hunt: Prove It. Skill 6.EE.A.4-2. Show two expressions are equivalent with properties, not with numbers.
// The known slip: they look different, so they are not equal. Here looking different proves nothing.
Sidekick.game(Sidekick.shell({
  shell: "glitchhunt",
  title: "Glitch Hunt: Prove It",
  emoji: "🧲",
  glow: "cyan",
  premise: "Two expressions look different. Are they secretly the same? Use the tools and prove it.",
  outro: "Swap, deal out, join, pull out. The look changes. The value never does.",
  hint: "Compare your screen with the twin. What is the first thing that has to change?",
  tag: "judges_by_looks",
  rounds: [
    { from: "4(n + 2)", to: "4n + 8", do: "deal", hint: "Deal the 4 out to n and to 2." },
    { from: "6(x + 12)", to: "6x + 12", do: "deal", fake: true, hint: "Deal the 6 out. Does 12 stay 12?" },
    { from: "2(x + 3) + x", to: "3x + 6", do: "deal swap join swap", hint: "Deal out first. Then bring the x parts next to each other." },
    { from: "6x + 12", to: "6(x + 2)", do: "pull", hint: "Which number divides 6x and 12?" },
    { alt: [
      { from: "3(y + 4) + 2y", to: "5y + 12", do: "deal swap join swap" },
      { from: "8 + 4(k + 1)", to: "4k + 12", do: "deal swap join" },
      { from: "5(m + 3) + 2", to: "5m + 5", do: "deal join", fake: true }
    ] }
  ],
}));
