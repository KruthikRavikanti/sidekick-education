// Ride Wars: The Same-Price Spot. Skill 8.EE.C.8-1. A solution of two equations is the point where both lines meet.
// The known slip: giving only the x-value.
Sidekick.game(Sidekick.shell({
  shell: "ridewars",
  title: "Ride Wars: The Same-Price Spot",
  emoji: "📍",
  premise: "Two ride apps, two price rules. Drop the pin where both rides cost exactly the same.",
  outro: "A solution is a pair, x and y, that works in both rules.",
  hint: "Put the miles into both rules. The spot works when both give the same price.",
  tag: "gives_only_x",
  rounds: [
    { kind: "meet", p: [2, 1], t: [1, 3], trap: [2, 0] },
    { kind: "meet", p: [1, 1], t: [-1, 7], trap: [3, 0] },
    { kind: "meet", p: [2, 0], t: [1, 3], hide: true, teach: 1, trap: [1, 2] },
    { kind: "meet", p: [2, 1], t: [1, 2], hide: true, trap: [2, 5] },
    { alt: [{ kind: "meet", p: [3, 1], t: [1, 5], hide: true, trap: [2, 0] }, { kind: "meet", p: [2, 2], t: [1, 6], hide: true, trap: [4, 0] }, { kind: "meet", p: [1, 4], t: [3, 0], hide: true, trap: [2, 0] }] }
  ],
}));
