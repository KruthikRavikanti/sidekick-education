// Pit Stop: Multiples. Skill 4.OA.B.4-2.
// A number is a multiple of each of its factors. Every stop has two jobs: bolt on the tires that are
// multiples, and fuel up to the next multiple. Mixing up factors and multiples is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "pitstop",
  title: "Pit Stop: Multiples",
  emoji: "🏎️",
  premise: "It is race day and you start at the back. Nail both jobs at every pit stop to gain a place.",
  outro: "Factors divide a number evenly. Multiples are the number times 1, 2, 3 and so on.",
  hint: "Multiples are the same size or bigger. Count up by the number: is it on the list?",
  tag: "confuses_factor_and_multiple",
  rounds: [
    { say: "Two jobs at every stop! Count by 6s: 6, 12, 18. Those are the multiples of 6.", tires: [3, 6, 12, 18, 2, 1], fit: [6, 12, 18], fuel: 24, trap: { fit: [1, 2, 3, 6] }, ask: "Tires: every multiple of 6.\nFuel: the first multiple of 6 after 20.", why: "1, 2 and 3 are factors of 6. Multiples of 6 are 6, 12, 18 and up.", win: "Great stop! 6, 12, 18 and 24 are all multiples of 6.", tell: ["Count by 6s: 6, 12, 18, 24. Those are the multiples.", "Stay on that list. The first one after 20 is 24.", "3, 2 and 1 are factors of 6. They stay on the rack."] },
    { say: "Count by 4s in your head: 4, 8, 12... Those are the multiples. Tap them, then set the fuel.", tires: [2, 4, 8, 1, 16, 20], fit: [4, 8, 16, 20], fuel: 16, trap: { fit: [1, 2, 4] }, ask: "Tires: every multiple of 4.\nFuel: the first multiple of 4 after 13.", why: "1 and 2 are factors of 4. Multiples of 4 are 4, 8, 12 and up.", win: "Great stop! 4, 8, 16 and 20 are all multiples of 4.", tell: ["Count by 4s: 4, 8, 12, 16, 20. Those are the multiples.", "Stay on that list. The first one after 13 is 16.", "2 and 1 are factors of 4. They stay on the rack."] },
    { tires: [1, 5, 10, 15, 25, 3], fit: [5, 10, 15, 25], fuel: 25, trap: { fit: [1, 5] }, ask: "Tires: every multiple of 5.\nFuel: the first multiple of 5 after 21.", why: "1 is a factor of 5. Multiples of 5 are 5, 10, 15 and up.", win: "Great stop! 5, 10, 15 and 25 are all multiples of 5.", tell: ["Count by 5s: 5, 10, 15, 20, 25. Those are the multiples.", "Stay on that list. The first one after 21 is 25.", "1 is a factor of 5, and 3 is neither. Leave them."] },
    { alt: [
      { tires: [1, 3, 9, 12, 21, 5], fit: [3, 9, 12, 21], fuel: 18, trap: { fit: [1, 3] }, ask: "Tires: every multiple of 3.\nFuel: the first multiple of 3 after 16.", tell: ["Count by 3s: 3, 6, 9, 12, 15, 18, 21. All multiples.", "Stay on that list. The first one after 16 is 18.", "1 is a factor of 3, and 5 is neither. Leave them."] },
      { tires: [2, 4, 8, 16, 24, 1], fit: [8, 16, 24], fuel: 24, trap: { fit: [1, 2, 4, 8] }, ask: "Tires: every multiple of 8.\nFuel: the first multiple of 8 after 20.", tell: ["Count by 8s: 8, 16, 24. Those are the multiples.", "Stay on that list. The first one after 20 is 24.", "4, 2 and 1 are factors of 8. They stay on the rack."] } ] },
  ],
}));
