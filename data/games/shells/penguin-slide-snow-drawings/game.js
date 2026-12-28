// Penguin Slide: Snow Drawings. Skill K.OA.A.1-2. Draw the story in the snow and cross out the ones that left.
// The known slip: drawing both numbers and crossing nothing out.
Sidekick.game(Sidekick.shell({
  shell: "penguinslide",
  title: "Penguin Slide: Snow Drawings",
  emoji: "✏️",
  premise: "Draw the penguins in the snow. Did some swim away? Cross them out!",
  outro: "Cross out what goes away. Count what is left.",
  hint: "Draw the first ones. Then show what happened to them.",
  tag: "draws_both_numbers",
  sky: "snow",
  rounds: [
    { draw: 4, off: 1 },
    { draw: 2, more: 3 },
    { draw: 6, off: 3 },
    { draw: 4, more: 4, why: "That is one 4. Draw the other 4 too!" },
    { alt: [
      { draw: 7, off: 2 },
      { draw: 6, off: 4 },
      { draw: 5, off: 3 },
    ] },
  ],
}));
