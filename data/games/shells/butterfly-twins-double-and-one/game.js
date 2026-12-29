// Butterfly Twins: Double and One. Skill 1.OA.C.6-3. Use doubles and near doubles: 6 + 7 is 6 + 6 and 1 more.
// The known slip: 12 (the extra 1 is forgotten) or 14 (the extra 1 is added to both).
Sidekick.game(Sidekick.shell({
  shell: "butterflytwins",
  time: "morning",
  title: "Butterfly Twins: Double and One",
  emoji: "🦋",
  premise: "Stamp a double on her wings. Add the one dot that has no twin. How many flowers wake up?",
  outro: "Find the double first. Then add the 1 that is extra.",
  hint: "Both wings get the same double. Then look: is there 1 extra dot?",
  tag: "near_double_adjusts_the_wrong_way",
  rounds: [
    { kind: "near", a: 4, b: 5, trap: 10 },
    { kind: "near", a: 6, b: 7, trap: 14 },
    { kind: "near", a: 8, b: 8, trap: 17, hint: "Look at the tags. Is there an extra dot this time?" },
    { kind: "near", a: 8, b: 7, trap: 14 },
    { alt: [{ kind: "near", a: 8, b: 9, trap: 18 }, { kind: "near", a: 6, b: 5, trap: 10 }, { kind: "near", a: 7, b: 6, trap: 12 }] }
  ],
}));
