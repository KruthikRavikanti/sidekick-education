// Hot Air Balloon: Cancel the Gust. Skill 7.NS.A.1-1.
// Opposites combine to 0: the balloon is tied down and a gust will push it up or down by a known amount, so the child loads the opposite into the basket before letting go.
// The known slip: adding the same number again instead of its opposite, so a push of +3 gets 3 more heat
Sidekick.game(Sidekick.shell({
  shell: "balloon",
  title: "Hot Air Balloon: Cancel the Gust",
  emoji: "🎈",
  premise: "A gust of wind is coming! Load the basket so the balloon does not move at all.",
  outro: "A number and its opposite make 0.",
  hint: "How big is the push? Which way? Put in the same amount the other way.",
  tag: "opposites_double",
  rounds: [
    { heat: 3, bags: 0, gust: [3], trap: 6 },
    { heat: 0, bags: 2, gust: [-4], trap: -6 },
    { heat: 4, bags: 3, gust: [5], trap: 6 },
    { heat: 2, bags: 2, gust: [4, -7], trap: -3 },
    { alt: [{ heat: 1, bags: 3, gust: [-5, 2], trap: -5 }, { heat: 5, bags: 2, gust: [6, -2], trap: 7 }, { heat: 0, bags: 1, gust: [-6, 3], trap: -4 }, { heat: 2, bags: 0, gust: [3, 2], trap: 7 }] }
  ],
}));
