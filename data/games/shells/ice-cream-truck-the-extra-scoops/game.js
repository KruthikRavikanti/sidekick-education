// Ice Cream Truck: The Extra Scoops. Skill 2.MD.D.10-2.
// The known slip: gives the whole bar.
Sidekick.game(Sidekick.shell({
  shell: "icetruck",
  title: "Ice Cream Truck: The Extra Scoops",
  emoji: "🍦",
  time: "beach",
  premise: "The truck lost its song! Read the ice cream towers, serve the right scoops, and bring the notes back.",
  outro: "More means only the extra ones. In all means put them together.",
  hint: "Find where the short tower stops. Only the scoops above that are extra.",
  tag: "gives_the_whole_bar",
  rounds: [
    { graph: { mint: 6, lemon: 2, berry: 4, cherry: 5 }, take: "more", of: ["mint", "lemon"] },
    { graph: { peach: 3, berry: 4, cherry: 5, mint: 2 }, take: "both", of: ["berry", "cherry"] },
    { graph: { cherry: 4, grape: 7, lemon: 3, mint: 5 }, take: "more", of: ["grape", "cherry"], few: true },
    { graph: { mint: 5, peach: 3, cocoa: 2, berry: 4 }, take: "rest", of: ["mint"] },
    { alt: [
      { graph: { lemon: 5, cherry: 2, grape: 7, mint: 4 }, take: "more", of: ["grape", "cherry"] },
      { graph: { cocoa: 6, lemon: 3, berry: 4, peach: 7 }, take: "both", of: ["cocoa", "berry"] },
      { graph: { mint: 3, cherry: 7, lemon: 4, berry: 6 }, take: "more", of: ["cherry", "mint"], few: true },
    ] },
  ],
}));
