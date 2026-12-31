// Squid Ink: Same Numbers, New Story. Skill 5.NF.B.7-3. Which math is this? The numbers stay 3 and 1/4, the story changes.
// The known slip: dividing the other way round, 1/4 shared by 3 when 3 bottles are cut in fourths.
Sidekick.game(Sidekick.shell({
  shell: "squidink",
  title: "Squid Ink: Same Numbers, New Story",
  emoji: "🦑",
  premise: "The mail squid tells a story. Put the right ink on the desk and pick a tool. How much is it?",
  outro: "Ask first: how much is there, and what happens to it? Then use the numbers.",
  hint: "What is on the desk at the start of the story? And then what happens to it?",
  tag: "divides_the_other_way",
  rounds: [
    { job: "letters", bottles: 3, part: 4, ask: "3 bottles of ink. Every letter takes {1/4} bottle. How many letters?" },
    { job: "share", bottles: 3, part: 4, ask: "{1/4} bottle of ink is left for 3 thirsty squids. How much for each?" },
    { job: "bring", bottles: 3, part: 4, ask: "3 squids come in. Each one brings {1/4} bottle. How much ink is that?" },
    { job: "spill", bottles: 3, part: 4, ask: "3 bottles stood here. Then {1/4} bottle got spilled. How much ink now?" },
    { alt: [
      { job: "letters", bottles: 2, part: 5, ask: "A tiny letter takes {1/5} bottle. We have 2 bottles. How many letters?" },
      { job: "share", bottles: 4, part: 2, ask: "4 squids find {1/2} bottle of ink. All get the same. How much is that?" },
      { job: "bring", bottles: 3, part: 5, ask: "3 squids find {1/5} bottle of ink each. They pour it all together. How much is that?" }
    ] }
  ],
  spares: [
    { job: "share", bottles: 2, part: 3, ask: "2 squids find {1/3} bottle of ink. Both get the same. How much is that?" },
    { job: "letters", bottles: 3, part: 5, ask: "3 bottles of ink. A birthday letter takes {1/5} bottle. How many letters?" },
    { job: "letters", bottles: 4, part: 2, ask: "4 bottles of ink. A very long letter takes {1/2} bottle. How many letters?" },
    { job: "share", bottles: 5, part: 2, ask: "{1/2} bottle of ink is left for 5 thirsty squids. How much for each?" },
    { job: "share", bottles: 3, part: 5, ask: "{1/5} bottle of ink is left for 3 thirsty squids. How much for each?" },
    { job: "bring", bottles: 2, part: 5, ask: "2 squids come in. Each one brings {1/5} bottle. How much ink is that?" },
    { job: "bring", bottles: 3, part: 4, ask: "3 squids come in. Each one brings {1/4} bottle. How much ink is that?" },
    { job: "spill", bottles: 2, part: 6, ask: "2 bottles stood here. Then {1/6} bottle got spilled. How much ink now?" },
    { job: "spill", bottles: 4, part: 3, ask: "4 bottles stood here. Then {1/3} bottle got spilled. How much ink now?" }
  ],
}));
