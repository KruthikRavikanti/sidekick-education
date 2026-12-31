// Sunburnt Sharks: Lost Tips. Skill 6.G.A.1-3. Area of trapezoids and parallelograms by cutting them up.
// The slip: multiplying the longest side by the height, as if the shape filled its whole box.
Sidekick.game(Sidekick.shell({
  shell: "sharkscreen",
  title: "Sunburnt Sharks: Lost Tips",
  emoji: "🧴",
  premise: "These old sharks lost the tip of their fin years ago. They still want sunscreen, one blob a square.",
  outro: "Move the corners and a slanted shape becomes a rectangle. Do not pay for the empty corners.",
  hint: "What sticks out on one side fits into the empty corner above or below it.",
  tag: "slanted_shape_as_its_box",
  rounds: [
    { kind: "swing", wide: 8, top: 4, high: 4, lean: 4, who: "Old Bob" },
    { kind: "swing", wide: 9, top: 5, high: 4, lean: 2, who: "Captain Ruth" },
    { kind: "swing", wide: 6, top: 6, high: 5, lean: 2, who: "Leaning Lena", hint: "This one leans over. What sticks out at the bottom is missing at the top." },
    { kind: "swing", wide: 9, top: 7, high: 5, lean: 0, still: true, done: true, who: "Uncle Frank", ask: "Pelican did 9 × 5 and poured 45 for Uncle Frank. Mend it!", hint: "Is this fin a full box? What is missing at the corner?" },
    { alt: [
      { kind: "swing", wide: 9, top: 3, high: 6, lean: 4, still: true, who: "Big Bertha" },
      { kind: "swing", wide: 10, top: 6, high: 6, lean: 0, still: true, who: "Professor Jaw" },
      { kind: "swing", wide: 8, top: 6, high: 6, lean: 2, still: true, who: "Quiet Quentin" }] }
  ],
  spares: [
    { kind: "swing", wide: 12, top: 6, high: 5, lean: 3, still: true, who: "Uncle Frank", hint: "Split it: a rectangle in the middle and a triangle at each end." },
    { kind: "swing", wide: 8, top: 6, high: 4, lean: 0, still: true, done: true, who: "Finny", ask: "Pelican did 8 × 4 and poured 32 for Finny. Mend it!" },
    { kind: "swing", wide: 7, top: 3, high: 4, lean: 4, who: "Tiny Tim" },
    { kind: "swing", wide: 9, top: 5, high: 6, lean: 0, who: "Hazel" },
    { kind: "swing", wide: 10, top: 6, high: 5, lean: 2, who: "Dr. Gill" },
    { kind: "swing", wide: 8, top: 4, high: 6, lean: 2, who: "Mona" },
    { kind: "swing", wide: 5, top: 5, high: 4, lean: 4, who: "Slim" },
    { kind: "swing", wide: 7, top: 7, high: 6, lean: 2, who: "Wavy Dave" },
    { kind: "swing", wide: 10, top: 2, high: 5, lean: 4, still: true, who: "Grumpy Gus" },
    { kind: "swing", wide: 9, top: 7, high: 5, lean: 0, still: true, who: "Miss Marlin" }
  ],
}));
