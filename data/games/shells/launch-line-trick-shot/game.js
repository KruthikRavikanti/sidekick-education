// Launch Line: Trick Shot. Skill 7.RP.A.2-2. The height above 1 is the constant: up ÷ across.
// The known slip: dividing across by up.
Sidekick.game(Sidekick.shell({
  shell: "launchline",
  title: "Launch Line: Trick Shot",
  emoji: "🎯",
  premise: "One mirror, one laser, one faraway drone. You only get to set the height above 1.",
  outro: "The constant k is how much y you get for 1 of x: y ÷ x.",
  hint: "Share the height out over the steps across. How much is one step?",
  tag: "divides_in_the_wrong_order",
  rounds: [
    { shot: [4, 12], trap: 0.3, step: 0.1, grid: [6, 14, 1, 2], win: "12 ÷ 4 = 3. The line climbs 3 for every 1.", why: "The line has 4 steps to climb 12. How much is one step?" },
    { shot: [6, 15], trap: 0.4, step: 0.1, grid: [8, 18, 1, 3], win: "15 ÷ 6 = 2.5. That is the constant." },
    { shot: [4, 10], trap: 0.4, step: 0.1, grid: [6, 12, 1, 2], axes: ["pounds", "dollars"], ask: "4 pounds cost 10 dollars. Set the price of 1 pound, then fire.", win: "10 ÷ 4 = 2.5 dollars for each pound." },
    { shot: [8, 4], trap: 2, step: 0.1, grid: [10, 12, 1, 2], top: 12, win: "4 ÷ 8 = 0.5. A constant can be less than 1." },
    { alt: [{ shot: [5, 2], trap: 2.5, step: 0.1, grid: [7, 14, 1, 2], top: 14 }, { shot: [4, 5], trap: 0.8, step: 0.05, big: 0.5, grid: [6, 8, 1, 1] }, { shot: [6, 9], trap: 0.7, step: 0.1, grid: [8, 12, 1, 2], axes: ["songs", "minutes"], ask: "6 songs take 9 minutes. Set the time for 1 song, then fire." }] },
  ],
}));
