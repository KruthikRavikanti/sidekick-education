// Bubble Wrap Post: Pop by Tens. Skill K.CC.A.1-3. Count by tens to 100.
// The slip: thirty sounds like thirteen, so 13 stands where 30 should be.
Sidekick.game(Sidekick.shell({
  shell: "bubblewrap",
  title: "Bubble Wrap Post: Pop by Tens",
  emoji: "📦",
  premise: "Somebody is stuck in the mail! Pop the bubbles, ten in a row, to help them out.",
  outro: "10, 20, 30, 40, 50, 60, 70, 80, 90, 100! Every row is one more ten.",
  hint: "One row is ten. Count the rows: 10, 20, 30.",
  tag: "teens_for_tens",
  rounds: [
    { job: "pop", n: 30, who: "🦙" },
    { job: "pop", line: [30, 40, 0, 60], who: "🐙" },
    { job: "pop", n: 13, who: "🦛" },
    { job: "pop", n: 40, from: 14, who: "🐷" },
    { alt: [
      { job: "pop", line: [40, 50, 0, 70], who: "🐘" },
      { job: "pop", line: [70, 80, 0, 100], who: "🦒" },
      { job: "pop", n: 16, who: "🦁" }] }
  ],
  spares: [
    { job: "pop", n: 20, who: "🐸" },
    { job: "pop", n: 14, who: "🦒" },
    { job: "pop", n: 50, from: 15, who: "🐷" },
    { job: "pop", line: [10, 0, 30, 40], who: "🐸" }
  ],
}));
