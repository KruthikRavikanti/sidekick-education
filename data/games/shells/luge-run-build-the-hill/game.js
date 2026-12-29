// Luge Run: Build the Hill. Skill 5.NBT.A.4-2. Use a number line to show why a number rounds the way it does.
// The known slip: puts 6.37 before 6.35 on the line.
Sidekick.game(Sidekick.shell({
  shell: "luge",
  title: "Luge Run: Build the Hill",
  emoji: "🛷",
  premise: "Put the halfway flag and the sled on the line. Then let go and watch which way it rolls!",
  outro: "Past halfway rolls up to the next flag. Before halfway rolls back.",
  hints: ["Halfway has the same number of steps on both sides.", "Count the small steps from the first flag to your number."],
  tag: "misplaces_decimals",
  rounds: [
    { kind: "hill", n: "6.37", lo: "6.3", hi: "6.4", half: "6.35" },
    { kind: "hill", n: "2.84", lo: "2.8", hi: "2.9", half: "2.85" },
    { kind: "hill", n: "0.65", lo: "0.6", hi: "0.7", half: "0.65", trapAt: 4 },
    { kind: "hill", n: "0.849", lo: "0.8", hi: "0.9", half: "0.85", fine: true },
    { alt: [{ kind: "hill", n: "4.76", lo: "4.7", hi: "4.8", half: "4.75" }, { kind: "hill", n: "9.93", lo: "9.9", hi: "10.0", half: "9.95" }, { kind: "hill", n: "3.172", lo: "3.17", hi: "3.18", half: "3.175" }] }
  ],
}));
