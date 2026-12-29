// Mammoth Roundup: Fair Pens. Skill 3.OA.A.2-1. 12 ÷ 3 is 12 shared into 3 equal groups: everybody goes in, the same number in each pen.
// The known slip: thinks division is taking away (12 take away 3 is 9).
Sidekick.game(Sidekick.shell({
  shell: "mammoths",
  title: "Mammoth Roundup: Fair Pens",
  emoji: "🦣",
  premise: "Huge mammoths are scared of one tiny mouse. You are the mouse! Chase them into warm pens.",
  outro: "Dividing is fair sharing. Everybody goes in, the same in each pen.",
  hint: "Give each pen one. Then one more each, until nobody is left.",
  tag: "divide_as_take_away",
  sky: "ice",
  rounds: [
    { herd: 6, pens: 2 },
    { herd: 12, pens: 3 },
    { herd: 15, pens: 5, hint: "5 pens. Give each pen 1, then 2, then 3. Count as you go!" },
    { herd: 16, pens: 4, hint: "4 times what makes 16?" },
    { alt: [{ herd: 20, pens: 5 }, { herd: 18, pens: 3 }, { herd: 20, pens: 4 }] },
  ],
}));
