// Melon Ninja: The Melon Press. Skill 1.G.A.3-3. More equal shares means smaller shares.
// The known slip: a fourth looks bigger than a half because 4 is more than 2.
Sidekick.game(Sidekick.shell({
  shell: "melonslice",
  title: "Melon Ninja: The Melon Press",
  emoji: "🥝",
  premise: "The melon press can cut 2, 3, 4 or more equal shares. Which cut gives a bigger share? Weigh it!",
  outro: "More equal shares make smaller shares.",
  hint: "More shares: each one is smaller. Fewer shares: each one is bigger.",
  tag: "more_shares_look_bigger",
  sky: "night",
  rounds: [
    { than: 2, want: "smaller", cut: "round", ask: "You are not so hungry. Make a SMALLER share than Tutu has!" },
    { than: 4, want: "bigger", cut: "round", ask: "You are very hungry! Make a BIGGER share than Tutu has." },
    { than: 3, want: "smaller", cut: "box", ask: "For your tiny lunch box: a SMALLER share than Tutu!" },
    { than: 4, want: "both", cut: "round" },
    { alt: [{ than: 3, want: "both", cut: "round" }, { than: 4, want: "both", cut: "box" }, { than: 5, want: "both", cut: "round" }] },
  ],
}));
