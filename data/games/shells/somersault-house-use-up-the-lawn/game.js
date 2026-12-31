// Somersault House: Use Up the Lawn. Skill 3.MD.D.8-2. The perimeter and one side are known (or it is a square), the other side is not.
// The mistake: the perimeter is used like an area. 30 steps of lawn and 5 wide gives 30 / 5 = 6, but a 5 by 6 house rolls only 22 steps. Real answer: 10.
Sidekick.game(Sidekick.shell({
  shell: "somersault",
  title: "Somersault House: Use Up the Lawn",
  emoji: "🏡",
  time: "evening",
  premise: "The lawn is ready. Make the house just big enough to use it up in one somersault!",
  outro: "The lawn is the way around. Take off the sides you know, then share the rest.",
  hint: "All the sides together are as long as the lawn. Which ones do you know?",
  tag: "divides_as_if_area",
  rounds: [
    { kind: "grow", lawn: 30, wide: 5 },
    { kind: "grow", lawn: 24, tall: 8 },
    { kind: "grow", lawn: 36, square: true },
    { kind: "grow", lawn: 30, tall: 3 },
    { alt: [
      { kind: "grow", lawn: 24, wide: 3 },
      { kind: "grow", lawn: 36, wide: 12 },
      { kind: "grow", lawn: 30, wide: 10 }
    ] }
  ],
  spares: [
    { kind: "grow", lawn: 30, wide: 6 },
    { kind: "grow", lawn: 36, tall: 6 }
  ]
}));
