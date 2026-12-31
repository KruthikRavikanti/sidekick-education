// Squid Ink: The Night Press. Skill 6.NS.A.1-3. Which math is this? Where a number hangs on the machine decides it.
// The known slip: dividing the other way round, so 6 bottles with 3/4 a poster make 1/8 of a poster.
Sidekick.game(Sidekick.shell({
  shell: "squidink",
  title: "Squid Ink: The Night Press",
  emoji: "🖨️",
  premise: "The press has three dials. The story gives you two numbers. Hang them right, then set the last one.",
  outro: "Find out what each number means first. The question is the dial that is still empty.",
  hint: "Which number is all the ink, and which one is only for a single print?",
  tag: "divides_the_other_way",
  rounds: [
    { tank: "6", one: "3/4", many: "?", trap: ["3/4", "6", "?"], ask: "6 bottles of ink. One poster takes {3/4} of a bottle. How many posters?" },
    { tank: "?", one: "3/4", many: "6", trap: ["6", "3/4", "?"], ask: "6 posters, and each one takes {3/4} of a bottle. How much ink is that?" },
    { tank: "3/4", one: "?", many: "6", trap: ["6", "3/4", "?"], ask: "{3/4} of a bottle has to print 6 stickers. How much ink for each?" },
    { tank: "?", one: "6", many: "2/3", trap: ["6", "?", "2/3"], ask: "A banner takes 6 bottles. We print {2/3} of it. How much ink?" },
    { alt: [
      { tank: "4", one: "?", many: "2/5", trap: ["2/5", "?", "4"], ask: "4 bottles print only {2/5} of a banner. How much for the whole banner?" },
      { tank: "3/4", one: "1/8", many: "?", trap: ["1/8", "3/4", "?"], ask: "There is {3/4} of a bottle in the tank. A flyer takes {1/8}. How many flyers?" },
      { tank: "?", one: "3/4", many: "5", trap: ["5", "3/4", "?"], ask: "5 posters, {3/4} of a bottle a poster. How much ink has to be in the tank?" }
    ] }
  ],
  spares: [
    { tank: "2", one: "3/4", many: "?", trap: ["3/4", "2", "?"], ask: "2 bottles in the tank, {3/4} of a bottle a poster. How many posters, exactly?" },
    { tank: "3", one: "3/5", many: "?", trap: ["3/5", "3", "?"], ask: "3 bottles of ink. One poster takes {3/5} of a bottle. How many posters?" },
    { tank: "6", one: "2/3", many: "?", trap: ["2/3", "6", "?"], ask: "6 bottles of ink. One T-shirt takes {2/3} of a bottle. How many T-shirts?" },
    { tank: "?", one: "2/3", many: "5", trap: ["5", "2/3", "?"], ask: "5 posters, and each one takes {2/3} of a bottle. How much ink is that?" },
    { tank: "?", one: "5", many: "3/4", trap: ["5", "?", "3/4"], ask: "A banner takes 5 bottles. We print {3/4} of it. How much ink?" },
    { tank: "2/3", one: "?", many: "4", trap: ["4", "2/3", "?"], ask: "{2/3} of a bottle has to print 4 stickers. How much ink for each?" },
    { tank: "1/2", one: "?", many: "5", trap: ["5", "1/2", "?"], ask: "{1/2} of a bottle has to print 5 stickers. How much ink for each?" }
  ],
}));
