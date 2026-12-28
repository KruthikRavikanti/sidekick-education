// Launch Line: Write the Rule. Skill 7.RP.A.2-3. Total = rate times how many.
// The known slip: writing t = n + 7.
Sidekick.game(Sidekick.shell({
  shell: "launchline",
  title: "Launch Line: Write the Rule",
  emoji: "🛰",
  premise: "Program the drones with one short rule. Get it right and they all fly into the rings.",
  outro: "In y = kx, k is what ONE costs. Every time, you multiply.",
  hint: "What does one cost? What do 2 cost? What do you do each time?",
  tag: "adds_the_rate",
  rounds: [
    { rule: 7, out: "t", by: "n", grid: [4, 30, 1, 10], heads: ["tickets", "dollars"], axes: ["n", "t"], ask: "Each ticket costs 7 dollars. Write the total cost t of n tickets.", win: "t = 7n. 2 tickets cost 14, 3 tickets cost 21." },
    { rule: 2.5, out: "y", by: "x", step: 0.5, xs: [2, 4, 6], grid: [8, 20, 2, 5], heads: ["goes in", "comes out"], ask: "Table: x is 2, 4, 6 and y is 5, 10, 15. Write the rule.", win: "y = 2.5x. 5 ÷ 2 is 2.5, and so is 15 ÷ 6.", why: "Each pair has the same y ÷ x. That number multiplies x." },
    { rule: 4, out: "c", by: "w", xs: [1, 2, 3], secret: true, grid: [4, 20, 1, 5], heads: ["wraps", "dollars"], axes: ["w", "c"], ask: "3 wraps cost 12 dollars. Write the cost c of w wraps.", win: "c = 4w. 12 ÷ 3 is 4 dollars for each wrap.", why: "One wrap costs 4. Ten wraps cost ten times that, not 4 more." },
    { rule: 0.5, out: "m", by: "s", step: 0.5, big: 5, xs: [2, 4, 6], secret: true, grid: [8, 8, 2, 2], heads: ["songs", "minutes"], axes: ["s", "m"], ask: "Half a minute of ads per song. Write minutes m for s songs.", win: "m = 0.5s. A number less than 1 is fine: 6 songs, 3 minutes.", why: "Half a minute for EACH song. So multiply the songs by 0.5." },
    { alt: [
      { rule: 12, out: "e", by: "h", xs: [1, 2, 3], secret: true, grid: [4, 40, 1, 10], heads: ["hours", "dollars"], axes: ["h", "e"], ask: "5 hours of work pays 60 dollars. Write earnings e for h hours." },
      { rule: 1.5, out: "d", by: "t", step: 0.5, big: 5, xs: [2, 4, 6], secret: true, grid: [8, 12, 2, 3], heads: ["minutes", "blocks"], axes: ["t", "d"], ask: "A skater rolls 6 blocks in 4 minutes. Write blocks d for t minutes." },
      { rule: 3.5, out: "p", by: "b", step: 0.5, big: 5, xs: [1, 2, 4], secret: true, grid: [5, 16, 1, 4], heads: ["bobas", "dollars"], axes: ["b", "p"], ask: "2 bobas cost 7 dollars. Write the price p of b bobas." },
    ] },
  ],
}));
