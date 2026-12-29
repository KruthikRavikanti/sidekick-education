// Story Stage: What Happens Next?. Skill 1.OA.A.1-1.
// Add-to and take-from stories, played by acting the story out with puppets. The stage at the end is the answer.
// Doing the opposite of what the story says (7 frogs, 2 go away, shows 9) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "stage",
  title: "Story Stage: What Happens Next?",
  emoji: "🎭",
  premise: "A puppet show! Read the tiny story and act it out.",
  outro: "Come in means more. Go away means fewer.",
  hint: "Read one line. Do it. Then the next line.",
  tag: "does_the_opposite",
  rounds: [
    { acts: [4, 3], trap: 1 },
    { acts: [7, -2], trap: 9 },
    { acts: [6, 5], trap: 1 },
    { acts: [12, -4], trap: 16 },
    { alt: [{ acts: [9, -3], trap: 12 }, { acts: [8, 6], trap: 2 }, { acts: [13, -5], trap: 18 }, { acts: [7, 6], trap: 1 }] },
  ],
}));
