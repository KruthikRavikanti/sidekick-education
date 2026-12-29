// Ride Wars: Write the Rules. Skill 8.EE.C.8-4. Write and solve a system from a word problem.
// The known slip: writing equations that do not match the story, such as money set equal to the number of rides.
Sidekick.game(Sidekick.shell({
  shell: "ridewars",
  title: "Ride Wars: Write the Rules",
  emoji: "🧾",
  premise: "The boss only talks in stories. Turn each one into two rules, and the street acts them out.",
  outro: "One rule counts the things. The other counts the money.",
  hint: "Ask what each number counts: rides, dollars for one, or dollars in all.",
  tag: "equations_do_not_match_story",
  rounds: [
    { kind: "story", n: 10, total: 62, each: [8, 5] },
    { kind: "split", sum: 20, more: 6 },
    { kind: "story", n: 8, total: 50, each: [10, 4], names: ["cabs", "scooters"], car: ["🚕", "🛴"] },
    { kind: "split", sum: 27, more: 3, names: ["pink", "teal"], story: "Pink and Teal drove 27 miles. Pink drove 3 more." },
    { alt: [{ kind: "story", n: 9, total: 47, each: [7, 3] , names: ["buses", "bikes"], car: ["🚌", "🚲"] }, { kind: "story", n: 7, total: 46, each: [8, 6] }, { kind: "story", n: 10, total: 44, each: [6, 4], names: ["cabs", "bikes"], car: ["🚕", "🚲"] }] }
  ],
}));
