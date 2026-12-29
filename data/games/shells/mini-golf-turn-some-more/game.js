// Mini Golf: Turn Some More. Skill 4.MD.C.7-1.
// Angles add (30 degrees and 45 more is 75), played as turning a putter further from where it already points.
// Putting at only the second number, as if starting from 0, is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "golf",
  title: "Mini Golf: Turn Some More",
  emoji: "⛳",
  premise: "Your putter is already turned. Turn it some more, then putt!",
  outro: "Two turns make one bigger angle. Add them.",
  hint: "The blue line is where you start. Turn more from there.",
  tag: "ignores_the_first_part",
  rounds: [
    { turn: [30, 40], trap: 40 },
    { turn: [60, 30], trap: 30 },
    { turn: [45, 90], trap: 90 },
    { turn: [20, 35], trap: 35 },
    { alt: [{ turn: [50, 40], trap: 40 }, { turn: [90, 45], trap: 45 }, { turn: [35, 70], trap: 70 }, { turn: [15, 60], trap: 60 }] },
  ],
}));
