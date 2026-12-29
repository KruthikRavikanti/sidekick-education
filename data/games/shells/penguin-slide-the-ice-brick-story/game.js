// Penguin Slide: The Ice Brick Story. Skill 1.OA.A.1-4. Build the number sentence from ice bricks, with a cloud for the hidden number.
// The known slip: writing both known numbers first, so 5 + 12 = ?
Sidekick.game(Sidekick.shell({
  shell: "penguinslide",
  title: "Penguin Slide: The Ice Brick Story",
  emoji: "🧱",
  premise: "Build the story with ice bricks. The cloud goes where nobody knows the number!",
  outro: "The cloud goes where the hidden number is in the story.",
  hint: "First, what happened, and now. Where is the cloud?",
  tag: "box_always_at_the_end",
  sky: "night",
  rounds: [
    { film: ["+", 5, null, 12], wall: true },
    { film: ["−", 14, 5, null], wall: true, end: 1 },
    { film: ["−", null, 4, 9], wall: true, start: 1 },
    { film: ["+", 8, null, 15], wall: true },
    { alt: [
      { film: ["+", 6, null, 13], wall: true },
      { film: ["−", null, 3, 8], wall: true, start: 1 },
      { film: ["+", null, 4, 11], wall: true, start: 1 },
    ] },
  ],
}));
