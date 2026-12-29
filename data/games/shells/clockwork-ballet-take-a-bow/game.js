// Clockwork Ballet: Take a Bow. Skill 4.OA.B.4-2. Know a number is a multiple of each of its factors. The known slip: mixing up factor and multiple.
Sidekick.game(Sidekick.shell({
  shell: "clockwork",
  title: "Clockwork Ballet: Take a Bow",
  emoji: "🩰",
  premise: "The wheel turns once. Will every dancer end up facing us? Pick the right cogs!",
  outro: "A number is a multiple of each of its factors. Its factors fit in with nothing left over.",
  hint: "Count by the teeth of a cog. Do you land on the big number?",
  tag: "confuses_factor_and_multiple",
  velvet: "#31204f",
  rounds: [
    { bow: 12, pegs: 2, cogs: [4, 5, 6, 8], trap: [5, 8] },
    { bow: 20, pegs: 3, cogs: [4, 5, 6, 8, 10], trap: [6, 8, 5] },
    { wheel: [16, 18, 20, 24], dance: [4, 6], trap: 18, teach: 1, hint: "Count by 4s and count by 6s. Which wheel is in both?" },
    { bow: 36, pegs: 3, cogs: [6, 8, 9, 10, 12], trap: [8, 10, 6] },
    { alt: [{ bow: 24, pegs: 3, cogs: [5, 6, 7, 8, 9, 12], trap: [5, 7, 9] }, { bow: 30, pegs: 3, cogs: [5, 6, 7, 8, 10, 12], trap: [7, 8, 12] }, { wheel: [18, 20, 24, 28, 30, 32], dance: [6, 8], trap: 18 }] }
  ],
}));
