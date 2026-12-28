// Snowball Roll: Hat on Top. Skill 1.OA.A.2-1. Add three numbers with a sum up to 20.
// The known slip: adding only two of the three numbers.
Sidekick.game(Sidekick.shell({
  shell: "snowroll",
  title: "Snowball Roll: Hat on Top",
  emoji: "⛄",
  sky: "gold",
  premise: "Three friends rolled snowballs. How tall is the snowman? Get the hat ready!",
  outro: "To add three numbers, use all three. 4 + 6 + 3 = 13.",
  hint: "Add two of the balls first. Then add the third one.",
  tag: "adds_only_two_numbers",
  rounds: [
    { kind: "hat", nums: [4, 6, 3], trap: 10, who: ["🦊", "🐻", "🐰"], ask: "Fox rolled 4, Bear 6, Rabbit 3. How high is the hat?" },
    { kind: "hat", nums: [5, 2, 8], trap: 7, who: ["🐱", "🐶", "🐟"], ask: "5 cats, 2 dogs, 8 fish. One ball each kind. How high?" },
    { kind: "hat", nums: [3, 9, 4], trap: 12, who: ["🐸", "🐼", "🐭"], ask: "Frog rolled 3, Panda 9, Mouse 4. How high is the hat?" },
    { kind: "hat", nums: [6, 6, 5], trap: 12, who: ["🐨", "🐷", "🦉"] },
    { alt: [
      { kind: "hat", nums: [8, 3, 7], trap: 11, who: ["🐯", "🐰", "🐻"] },
      { kind: "hat", nums: [9, 4, 1], trap: 13, who: ["🐼", "🦊", "🐭"] },
      { kind: "hat", nums: [2, 8, 9], trap: 10, who: ["🐸", "🐷", "🐨"] }
    ] }
  ],
}));
