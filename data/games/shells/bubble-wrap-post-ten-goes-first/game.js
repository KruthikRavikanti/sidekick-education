// Bubble Wrap Post: Ten Goes First. Skill K.CC.A.1-1. The numbers from 1 to 20 in order.
// The slip: "fourteen" starts with four, so 41 stands where 14 should be.
Sidekick.game(Sidekick.shell({
  shell: "bubblewrap",
  title: "Bubble Wrap Post: Ten Goes First",
  emoji: "🎁",
  premise: "One number fell off the line. Hang it on the machine and it wraps that many bubbles.",
  outro: "11, 12, 13, 14, 15, 16, 17, 18, 19, 20! In a teen number the 1 goes first.",
  hint: "Count along the line. The ten goes on the first hook.",
  tag: "teen_digits_swapped",
  rounds: [
    { job: "tag", line: [12, 13, 0, 15], tiles: [4, 1, 5], who: "🐙" },
    { job: "tag", line: [0, 16, 17, 18], tiles: [5, 6, 1], who: "🦙" },
    { job: "tag", line: [8, 9, 0, 11], tiles: [0, 1, 9], who: "🐸" },
    { job: "tag", line: [15, 16, 0, 18], tiles: [7, 6, 1], hung: true, who: "🐷" },
    { alt: [
      { job: "tag", line: [14, 15, 0, 17], tiles: [6, 5, 1], who: "🦛" },
      { job: "tag", line: [10, 11, 0, 13], tiles: [2, 3, 1], who: "🐘" },
      { job: "tag", line: [16, 17, 0, 19], tiles: [8, 7, 1], who: "🦁" }] }
  ],
  spares: [
    { job: "tag", line: [11, 12, 0, 14], tiles: [3, 1, 2], who: "🦒" },
    { job: "tag", line: [17, 18, 0, 20], tiles: [9, 8, 1], who: "🦛" },
    { job: "tag", line: [0, 14, 15, 16], tiles: [3, 1, 4], hung: "right", who: "🦁" },
    { job: "tag", line: [17, 18, 0, 20], tiles: [9, 8, 1], hung: true, who: "🐙" }
  ],
}));
