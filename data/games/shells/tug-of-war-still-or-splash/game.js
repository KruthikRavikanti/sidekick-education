// Tug of War: Still or Splash? Skill 1.OA.D.7-2. Is the equation true? It is when both sides are the same amount.
// The known slip: 7 = 3 + 4 looks "backwards", and 4 + 1 = 5 + 2 looks fine because 4 + 1 is 5.
Sidekick.game(Sidekick.shell({
  shell: "tugwar",
  title: "Tug of War: Still or Splash?",
  emoji: "🦋",
  sky: "sunset",
  premise: "Butterflies nap on ropes that stay still. Find the ropes where both sides pull the same!",
  outro: "An equation is true when both sides are the same amount.",
  hint: "Count the stripes on each side of the = sign. Are they the same?",
  tag: "answer_on_the_left_is_backwards",
  rounds: [
    { kind: "judge", ropes: ["2 + 3 = 5", "6 = 6", "4 + 1 = 3"], trap: [0], ask: "Butterflies nap on still ropes. Which ones pull the same?" },
    { kind: "judge", ropes: ["7 = 3 + 4", "2 + 2 = 5", "5 + 1 = 6"], trap: [2], ask: "Three ropes, sleepy butterflies. Which ropes will not wiggle?" },
    { kind: "judge", hide: true, ropes: ["4 + 1 = 5 + 2", "8 = 5 + 3", "2 + 5 = 5 + 2"], trap: [0], ask: "Now the dogs hide! Read the signs. Which ropes stay still?" },
    { kind: "judge", hide: true, ropes: ["9 = 4 + 5", "3 + 4 = 7 + 1", "6 + 0 = 6"], trap: [1, 2], ask: "The dogs giggle in the hedge. Which ropes stay still?" },
    { alt: [
      { kind: "judge", hide: true, ropes: ["10 = 6 + 4", "5 + 3 = 8 + 1", "4 + 3 = 2 + 5"], trap: [1], ask: "Last ropes! Where can a butterfly nap?" },
      { kind: "judge", hide: true, ropes: ["3 + 3 = 1 + 5", "2 + 6 = 8", "5 = 2 + 4"], trap: [1], ask: "Last ropes! Where can a butterfly nap?" },
      { kind: "judge", hide: true, ropes: ["8 = 8", "3 + 2 = 5 + 4", "7 = 1 + 6"], trap: [1], ask: "Last ropes! Where can a butterfly nap?" }
    ] }
  ],
}));
