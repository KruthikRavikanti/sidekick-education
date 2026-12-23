// Skate Ramp: Platform to Platform. Skill 8.F.B.4-1.
// Rate of change from two points as a ramp between two platforms: the child counts the change in over and the change in up from the low platform, then sets how far up for every 1 over.
// The known slip: using only where the top platform is (its up ÷ its over) and ignoring where the ramp starts
Sidekick.game(Sidekick.shell({
  shell: "ramp",
  title: "Skate Ramp: Platform to Platform",
  emoji: "🛹",
  premise: "This ramp starts on a low platform. Count the CHANGE: how far over, how far up?",
  outro: "Count from where the ramp starts: change in up ÷ change in over.",
  hint: "Start at the low platform. How many steps over to the flag? How many up?",
  tag: "ignores_the_start",
  rounds: [
    { from: [2, 2], to: [4, 8], trap: 2 },
    { from: [1, 3], to: [4, 6], trap: 1.5 },
    { from: [2, 1], to: [4, 6], trap: 1.5 },
    { from: [4, 1], to: [6, 3], trap: 0.5 },
    { alt: [{ from: [1, 1], to: [2, 5], trap: 2.5 }, { from: [2, 4], to: [4, 6], trap: 1.5 }, { from: [2, 1], to: [4, 8], trap: 2 }, { from: [2, 0], to: [4, 8], trap: 2 }, { from: [3, 0], to: [6, 6], trap: 1 }] }
  ],
}));
