// Hot Air Balloon: Heavy Sandbags. Skill 7.NS.A.1-2.
// Adding positive and negative numbers as moving a balloon on a number line that runs from the sky down into a canyon: a puff of heat is +1 and a sandbag is −1, and the balloon moves one step with every tap.
// The known slip: moving the wrong way for a negative number, so 3 + (−5) ends at 8
Sidekick.game(Sidekick.shell({
  shell: "balloon",
  title: "Hot Air Balloon: Heavy Sandbags",
  emoji: "🎈",
  premise: "Fly over the canyon! Heat is +1 and lifts you. A sandbag is −1 and pulls you down.",
  outro: "Adding a negative takes you down. Adding a positive takes you up.",
  hint: "Is the number you add a heat number or a sandbag number? Which way does that take you?",
  tag: "moves_wrong_way",
  rounds: [
    { heat: 5, bags: 2, op: "+", n: -5, trap: 8 },
    { heat: 1, bags: 4, op: "+", n: 6, trap: -9 },
    { heat: 0, bags: 2, op: "+", n: -4, trap: 2 },
    { heat: 4, bags: 0, op: "+", n: -6, trap: 10 },
    { alt: [{ heat: 2, bags: 0, op: "+", n: -7, trap: 9 }, { heat: 0, bags: 5, op: "+", n: 3, trap: -8 }, { heat: 1, bags: 0, op: "+", n: -8, trap: 9 }, { heat: 0, bags: 3, op: "+", n: -5, trap: 2 }] }
  ],
}));
