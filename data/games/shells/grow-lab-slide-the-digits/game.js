// Grow Lab: Slide the Digits. Skill 5.NBT.A.2-2.
// Times 10 slides every digit one slot left, divide by 10 one slot right. The point never moves.
// Sliding the wrong way (3.2 x 10 as 0.32) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "zap",
  title: "Grow Lab: Slide the Digits",
  emoji: "💡",
  premise: "Zap your pet bigger or smaller! Slide the digits to set its new size.",
  outro: "The point stays put. The digits slide: left is bigger, right is smaller.",
  hint: "Bigger means every digit slides left. One slot for 10, two for 100.",
  tag: "slides_the_wrong_way",
  rounds: [
    { start: 3.2, times: 10, trap: 0.32 },
    { start: 45, divide: 10, trap: 450 },
    { start: 0.7, times: 100, trap: 0.007 },
    { start: 25, divide: 100, trap: 2500 },
    { alt: [{ start: 1.2, times: 1000, trap: 120 }, { start: 0.05, times: 1000, trap: 0.5 }, { start: 40, divide: 1000, trap: 0.4 }, { start: 700, divide: 1000, trap: 7 }, { start: 0.6, times: 1000, trap: 60 }] },
  ],
}));
