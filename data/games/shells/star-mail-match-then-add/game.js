// Star Mail: Match, Then Add. Skill 8.EE.A.4-2. Adding and subtracting in scientific notation.
// The known slip: adding the front numbers without matching the powers.
Sidekick.game(Sidekick.shell({
  shell: "starmail",
  title: "Star Mail: Match, Then Add",
  emoji: "📦",
  premise: "Load two parcels on one rocket. First match their engines, then close the nose cone on the cargo.",
  outro: "Match the engines first. Then add or take away the front numbers.",
  hint: "Ten small blocks make one big block. Turn the small engine up until both match.",
  tag: "adds_without_matching_powers",
  rounds: [
    { kind: "load", a: [3, 4], b: [2, 3] },
    { kind: "load", a: [5, 6], b: [4, 5], minus: true },
    { kind: "load", a: [6, 5], b: [3, 4], flip: true },
    { kind: "load", a: [2.5, 8], b: [5, 7], hard: true },
    { alt: [{ kind: "load", a: [4, 7], b: [3, 6] }, { kind: "load", a: [7, 5], b: [2, 4], minus: true }, { kind: "load", a: [1, -3], b: [6, -4], flip: true }] }
  ],
}));
