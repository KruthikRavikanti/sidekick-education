// Story Stage: Two-Part Story. Skill 2.OA.A.1-2.
// Two-step stories, played by acting out both parts with puppets. The stage at the end is the answer.
// Stopping after the first part (5 frogs, 3 come in, 2 go away, shows 8) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "stage",
  title: "Story Stage: Two-Part Story",
  emoji: "🎭",
  premise: "This show has two parts. Act out both!",
  outro: "Two parts. Do the first, then the second.",
  hint: "There are two things that happen. Did you do both?",
  tag: "stops_after_the_first_step",
  rounds: [
    { acts: [5, 3, -2], trap: 8 },
    { acts: [9, -4, 6], trap: 5 },
    { acts: [6, 7, -5], trap: 13 },
    { acts: [12, -3, -4], trap: 9 },
    // the last round ends far from where it starts, so tapping at random does not land on it
    { alt: [{ acts: [6, 9, -3], trap: 15 }, { acts: [15, -4, -5], trap: 11 }, { acts: [5, 8, -2], trap: 13 }, { acts: [16, -3, -6], trap: 13 }] },
  ],
}));
