// Star Mail: Calculator Code. Skill 8.EE.A.4-3. Reading calculator scientific notation.
// The known slip: misreading E6 as times 6, as extra digits, or as six more zeros.
Sidekick.game(Sidekick.shell({
  shell: "starmail",
  title: "Star Mail: Calculator Code",
  emoji: "🧮",
  premise: "The old mail scanner has a tiny screen. It writes 2.5E6. Pull the tape to print the number the long way.",
  outro: "E6 means times 10 to the 6th. The point moves 6 places.",
  hint: "The number after E is how many places the point moves. A minus makes the number tiny.",
  tag: "misreads_e_notation",
  rounds: [
    { kind: "code", front: "3", e: 4, of: "letters today", trap: 3 },
    { kind: "code", front: "2.5", e: 6, of: "letters this year", trap: 7 },
    { kind: "code", front: "4", e: -3, of: "kg for one letter", trap: 3 },
    { kind: "code", front: "3.08", e: 5, of: "km flown", trap: 7 },
    { alt: [{ kind: "code", front: "7.2", e: -4, of: "kg for one stamp", trap: 4 }, { kind: "code", front: "6.4", e: 5, of: "stamps sold", trap: 6 }, { kind: "code", front: "1.5", e: -2, of: "kg for one card", trap: 2 }] }
  ],
}));
