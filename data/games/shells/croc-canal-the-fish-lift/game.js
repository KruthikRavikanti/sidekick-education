// Croc Canal: The Fish Lift. Skill GA-3-NR.1.1-2. Compare four-digit numbers with >, = and <.
// The known slip: comparing from the ones side, so 4,089 looks bigger than 4,809.
Sidekick.game(Sidekick.shell({
  shell: "crocgate",
  title: "Croc Canal: The Fish Lift",
  emoji: "🏬",
  premise: "Two towers full of fish! Ride the lift from the top floor. Bite where the floors are not the same.",
  outro: "Start at the biggest place. The first place that is not the same decides.",
  place: "tower",
  hint: "Ride up to the thousands first. Go down only while both sides are the same.",
  tag: "compares_from_the_right",
  rounds: [
    { kind: "floors", a: 4089, b: 4809, ask: "The lift starts at the ones. Is that a good place to look?" },
    { kind: "floors", a: 7302, b: 7239, ask: "Pickle smells fish on every floor. Which tower has more?" },
    { kind: "floors", a: 987, b: 1023, ask: "One tower has an empty floor. Which tower has more?" },
    { kind: "floors", a: 5060, b: 5060, ask: "These towers look like twins. Are they? Check!" },
    { alt: [
      { kind: "floors", a: 6418, b: 6179, ask: "Last ride! Which tower has more fish?" },
      { kind: "floors", a: 3052, b: 3025, ask: "Last ride! Which tower has more fish?" },
      { kind: "floors", a: 8109, b: 8111, ask: "Last ride! Which tower has more fish?" }
    ] }
  ],
}));
