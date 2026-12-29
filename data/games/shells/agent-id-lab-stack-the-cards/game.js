// Agent ID Lab: Stack the Cards. Skill 2.NBT.A.3-1. Cards on top of each other make one number.
// The known slip: writing 30052 for three hundred fifty-two.
Sidekick.game(Sidekick.shell({
  shell: "agentcards",
  title: "Agent ID Lab: Stack the Cards",
  emoji: "🪪",
  premise: "Every agent has a secret number. Stack the see-through cards to make it!",
  outro: "Stack the hundreds, tens and ones. Then read what shows!",
  hint: "Big card first. Put the small cards on top, right sides lined up.",
  tag: "writes_parts_side_by_side",
  rounds: [
    { kind: "stack", make: 352, cards: [300, 50, 2], trap: [[300], [50, 2]] },
    { kind: "stack", make: 709, cards: [9, 700, 90], trap: [[700], [9]] },
    { kind: "stack", make: 416, cards: [60, 400, 6, 10], trap: [[400], [10, 6]] },
    { kind: "stack", make: 830, cards: [3, 30, 800, 80], trap: [[800], [30]] },
    { alt: [
      { kind: "stack", make: 605, cards: [50, 600, 5, 60], trap: [[600], [5]] },
      { kind: "stack", make: 218, cards: [80, 10, 200, 8], trap: [[200], [10, 8]] },
      { kind: "stack", make: 940, cards: [4, 900, 40, 90], trap: [[900], [40]] },
    ] },
  ],
}));
