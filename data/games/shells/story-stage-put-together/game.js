// Story Stage: Put Together. Skill K.OA.A.2-2.
// Put-together stories with the total unknown, within 10: a group is on stage, the story brings more in, and the stage at the end is the answer the child counts.
// The known slip: answering with one of the numbers in the story
Sidekick.game(Sidekick.shell({
  shell: "stage",
  title: "Story Stage: Put Together",
  emoji: "🎭",
  premise: "Some puppets are on stage. More are coming. Act it out and see how many there are.",
  outro: "Put two groups together and count them all.",
  hint: "Bring the new ones in one at a time. Then count everyone on stage.",
  tag: "answers_with_a_given_number",
  rounds: [
    { acts: [3, 2], trap: 1 },
    { acts: [4, 3], trap: 1 },
    { acts: [5, 2], trap: 3 },
    { acts: [6, 3], trap: 3 },
    { alt: [{ acts: [5, 4], trap: 1 }, { acts: [7, 2], trap: 5 }, { acts: [6, 4], trap: 2 }, { acts: [5, 3], trap: 2 }, { acts: [8, 2], trap: 6 }] }
  ],
}));
