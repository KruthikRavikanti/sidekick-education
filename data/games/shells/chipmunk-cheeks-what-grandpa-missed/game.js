// Chipmunk Cheeks: What Grandpa Missed. Skill K.OA.A.2-3. Retell a story before solving it: what was first, what happened then, what is there now.
// The slip: the child says the number that moved in the middle of the story, not what is there at the end (9 ducks, 4 swam away, "4").
Sidekick.game(Sidekick.shell({
  shell: "chipmunkcheeks",
  title: "Chipmunk Cheeks: What Grandpa Missed",
  emoji: "👴",
  premise: "Grandpa fell asleep and missed the best part. Act the story out for him, then feed the babies!",
  outro: "A story has a first, a then and a now. The answer is what is there now.",
  hint: "What was first? What happened then? Look in his cheeks: what is there now?",
  tag: "says_the_number_that_moved",
  rounds: [
    { kind: "tell", first: 5, away: 2, by: "feather" },
    { kind: "tell", first: 3, come: 4, by: "hedgehog" },
    { kind: "tell", first: 8, away: 3, by: "pepper" },
    { kind: "tell", first: 6, come: 3, by: "bird" },
    { alt: [
      { kind: "tell", first: 10, away: 4, by: "granny" },
      { kind: "tell", first: 9, away: 7, by: "pepper" },
      { kind: "tell", first: 9, away: 5, by: "feather" }
    ] }
  ],
  spares: [
    { kind: "tell", first: 7, away: 1, by: "granny" },
    { kind: "tell", first: 6, away: 5, by: "feather" },
    { kind: "tell", first: 10, away: 2, by: "pepper" },
    { kind: "tell", first: 2, come: 6, by: "mouse" },
    { kind: "tell", first: 4, come: 2, by: "bird" },
    { kind: "tell", first: 1, come: 3, by: "hedgehog" }
  ]
}));
