// Hot Air Balloon: Heavy Sandbags. Skill 7.NS.A.1-2.
// Adding positive and negative numbers as delivering parcels in a canyon town with a door for every height: the child ties on little balloons (+1) or hangs on sandbags (−1) by hand, and the town slides by one door for each.
// The known slip: moving the wrong way for a negative number, so 3 + (−5) ends at 8
Sidekick.game(Sidekick.shell({
  shell: "balloon",
  title: "Hot Air Balloon: Heavy Sandbags",
  emoji: "🎈",
  premise: "Parcels for the canyon town! A little balloon is +1 and lifts you. A sandbag is −1 and sinks you.",
  outro: "Adding a negative takes you down. Adding a positive takes you up.",
  hint: "Is the number you add for little balloons or for sandbags? Which way does that take you?",
  tag: "moves_wrong_way",
  rounds: [
    { heat: 5, bags: 2, op: "+", n: -5, trap: 8 },
    { heat: 1, bags: 4, op: "+", n: 6, trap: -9 },
    { heat: 0, bags: 2, op: "+", n: -4, trap: 2 },
    { heat: 4, bags: 0, op: "+", n: -6, trap: 10 },
    { alt: [{ heat: 2, bags: 0, op: "+", n: -7, trap: 9 }, { heat: 0, bags: 5, op: "+", n: 3, trap: -8 }, { heat: 1, bags: 0, op: "+", n: -8, trap: 9 }, { heat: 0, bags: 3, op: "+", n: -5, trap: 2 }] }
  ],
}));
