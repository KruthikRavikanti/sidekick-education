// Revolving Door: Next Room Over. Skill 7.G.B.5-1. Angles side by side on a straight pane share 180, in a square corner 90, straight across an X they are equal.
// The mistake: thinking the angle next door is the same size, so 130 next door means 130 here. The trap is always the neighbor's own number.
Sidekick.game(Sidekick.shell({
  shell: "revolvingdoor",
  title: "Revolving Door: Next Room Over",
  emoji: "🛎️",
  premise: "You run the door of a grand hotel. Swing the glass so a very wide ball gown fits next door.",
  outro: "Side by side on a straight line: together 180°. In a square corner: together 90°. Straight across: equal.",
  hint: "Your room and the room next door share one side. How much is there to share?",
  tag: "next_door_is_equal",
  rounds: [
    { next: 130, guest: "gown", hint: "One straight pane is 180°. The gown takes 130° of it." },
    { next: 62, square: true, guest: "accordion", turn: 45, hint: "A square corner is 90°. The accordion takes 62° of it." },
    { next: 65, across: 115, guest: "pizza", guest2: "umbrella", turn: -20, hint: "Straight across is the twin of your room. Next door is not." },
    { next: 55, fix: true, sofa: 90, guest: "umbrella", turn: 15, hint: "Sofa, umbrella and your room share one straight pane: 180°." },
    { alt: [
      { next: 57, sofa: 70, guest: "gown", turn: -15 },
      { next: 48, across: 132, guest: "accordion", guest2: "gown", turn: 30 },
      { kind: "next", across: 124, guest: "pizza", turn: -20, tag: "equal_and_together_swapped" },
      { next: 124, guest: "accordion", turn: 160 }
    ] }
  ],
  spares: [
    { next: 145, guest: "umbrella" },
    { next: 118, guest: "pizza", turn: 10 },
    { next: 66, square: true, guest: "umbrella", turn: 45 },
    { next: 29, square: true, guest: "gown", turn: 90 },
    { next: 72, across: 108, guest: "gown", guest2: "pizza", turn: -20 },
    { next: 39, across: 141, guest: "umbrella", guest2: "accordion", turn: 15 },
    { next: 44, sofa: 85, guest: "accordion", turn: 15 },
    { next: 75, sofa: 60, guest: "pizza", turn: -10 }
  ],
}));
