// Randy Decides: Under the Floor. Skill 7.SP.C.7-3. Compare what the model expects with what really happened.
// The mistake: everything is luck, so even 38 instead of 20 needs no reason. Round 3 is the other way round: there it IS just luck, and no floor needs to be opened.
Sidekick.game(Sidekick.shell({
  shell: "randy",
  title: "Randy Decides: Under the Floor",
  emoji: "🦝",
  premise: "One roommate washes far too often. Or is it all just luck? Find out, and look under the floor.",
  outro: "Results wobble around what we expect. Far away from it, look for a reason.",
  hint: "Which stack is far away from its line? A little off is normal.",
  tag: "luck_explains_everything",
  rounds: [
    { kind: "log", rooms: [5, 5, 5, 5], nights: 60, seen: [30, 11, 9, 10], odd: 0, what: "magnet", step: 5 },
    { kind: "log", rooms: [10, 4, 6], nights: 100, seen: [40, 38, 22], odd: 1, what: "raccoon", step: 10 },
    { kind: "log", rooms: [5, 5, 5, 5], nights: 80, seen: [23, 18, 17, 22], odd: -1, step: 5, tag: "any_difference_is_broken" },
    { kind: "log", rooms: [8, 2, 6, 4], nights: 100, seen: [36, 26, 22, 16], odd: 1, what: "cheese", step: 10 },
    { alt: [
      { kind: "log", rooms: [12, 3, 5], nights: 100, seen: [50, 32, 18], odd: 1, what: "cake", step: 5 },
      { kind: "log", rooms: [4, 6, 10], nights: 100, seen: [24, 27, 49], odd: -1, step: 10, tag: "any_difference_is_broken" },
      { kind: "log", rooms: [6, 6, 6, 2], nights: 100, seen: [36, 9, 39, 16], odd: 1, what: "cactus", step: 10 }
    ] }
  ],
  spares: [
    { kind: "log", rooms: [5, 5, 5, 5], nights: 80, seen: [25, 26, 3, 26], odd: 2, what: "ghost", step: 5 },
    { kind: "log", rooms: [2, 8, 10], nights: 200, seen: [44, 70, 86], odd: 0, what: "raccoon", step: 20 },
    { kind: "log", rooms: [3, 3, 3, 3], nights: 40, seen: [7, 6, 21, 6], odd: 2, what: "cheese", step: 5 },
    { kind: "log", rooms: [4, 4, 4], nights: 75, seen: [35, 5, 35], odd: 1, what: "sock", step: 5 },
    { kind: "log", rooms: [10, 5, 5], nights: 80, seen: [32, 36, 12], odd: 1, what: "magnet", step: 10 },
    { kind: "log", rooms: [4, 10, 6], nights: 100, seen: [3, 59, 38], odd: 0, what: "ghost", step: 10 }
  ]
}));
