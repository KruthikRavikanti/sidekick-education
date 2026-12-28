// Penguin Slide: Tell It Again. Skill K.OA.A.2-3. Hang three pictures in the story book: first, then, now.
// The known slip: adding the two numbers without listening to the story.
Sidekick.game(Sidekick.shell({
  shell: "penguinslide",
  title: "Penguin Slide: Tell It Again",
  emoji: "📖",
  premise: "Grandma penguin tells a story. Put her pictures in the book: first, then, now!",
  outro: "Ask what happened. Did some come, or did some leave?",
  hint: "What was there first? What happened then? How many now?",
  tag: "grabs_the_numbers",
  sky: "lilac",
  rounds: [
    { story: [3, "come", 3] },
    { story: [9, "away", 4], minus: 1 },
    { story: [6, "away", 5], minus: 1 },
    { story: [7, "come", 2] },
    { alt: [
      { story: [8, "away", 3], minus: 1 },
      { story: [7, "away", 3], minus: 1 },
      { story: [8, "away", 5], minus: 1 },
    ] },
  ],
}));
