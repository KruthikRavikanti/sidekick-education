// Penguin Slide: Under the Snow Cloud. Skill 1.OA.A.1-2. A snow cloud hides one part of the story. Act it forward, or go back in time.
// The known slip: adding the two numbers that are given.
Sidekick.game(Sidekick.shell({
  shell: "penguinslide",
  title: "Penguin Slide: Under the Snow Cloud",
  emoji: "🌨️",
  premise: "A snow cloud hides part of the story. Slide penguins on or off to find it!",
  outro: "Act the story out. Forward to the end, or back to the start.",
  hint: "What do we know? Make the ice match that part of the story.",
  tag: "adds_both_numbers",
  sky: "grey",
  rounds: [
    { film: ["+", 5, null, 12] },
    { film: ["−", null, 4, 9], start: 1 },
    { film: ["−", 14, null, 6] },
    { film: ["+", null, 3, 11], start: 1 },
    { alt: [
      { film: ["−", null, 6, 8], start: 1 },
      { film: ["+", null, 5, 12], start: 1 },
      { film: ["−", null, 5, 11], start: 1 },
    ] },
  ],
}));
