// Skate Ramp: How Steep?. Skill 7.RP.A.2-2.
// The constant of proportionality as the steepness of a ramp: the child sets how far up the ramp goes for every 1 over, and the ramp is that piece repeated.
// The known slip: dividing the wrong way round (over ÷ up), or taking away instead of dividing
Sidekick.game(Sidekick.shell({
  shell: "ramp",
  title: "Skate Ramp: How Steep?",
  emoji: "🛹",
  premise: "Build a ramp up to the platform! Set how far UP it goes for every 1 step OVER.",
  outro: "Steepness is how far up for every 1 over: up ÷ over.",
  hint: "How far over is the platform? How far up? Share the up by the over.",
  tag: "divides_wrong_order",
  rounds: [
    { to: [4, 8], trap: 0.5 },
    { to: [3, 6], trap: 0.5 },
    { to: [6, 3], trap: 2 },
    { to: [4, 6], trap: 2 },
    { alt: [{ to: [2, 5], trap: 3 }, { to: [2, 7], trap: 5 }, { to: [2, 6], trap: 4 }, { to: [4, 6], trap: 2 }, { to: [2, 8], trap: 0.5 }] }
  ],
}));
