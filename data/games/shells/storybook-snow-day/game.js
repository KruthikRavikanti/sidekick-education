// Storybook: Snow Day. Skill RL.K.2-2. Ages 5 to 7.
// Telling the beginning, middle and end of a story in order, in a short book the child casts.
// Mixing up the order is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "storybook",
  level: "early",
  title: "Storybook: Snow Day",
  emoji: "📖",
  premise: "Pick who is in your book. Then read it and tell what happened in order.",
  outro: "A story has a beginning, a middle and an end. Tell them in that order.",
  hint: "Think back. What happened at the very start?",
  tag: "mixes_up_the_order",
  things: [["hat", "🎩"], ["scarf", "🧣"], ["carrot", "🥕"]],
  rounds: [
    { sky: "day", props: ["❄️", "🏠", "🌨️"],
      lines: ["{hero} woke up. Snow!", "{hero} put on boots.", "{hero} ran out to find {buddy}."],
      ask: "What did {hero} do FIRST? Tap the sentence.", answer: 0, trap: 2,
      hint: "First means at the start. Look at the top of the page.",
      why: "That is the last thing on this page. First is where the page starts.", win: "Yes! Waking up came first. Turn the page." },
    { job: "word", sky: "day", props: ["❄️", "🌲"], then: ["⛄"],
      lines: ["{hero} and {buddy} rolled a big snowball.", "They put a small snowball on top.", "Then {hero} gave the snowman a {thing}."],
      ask: "What was the LAST thing the friends did on this page?", fill: "Last, they gave the snowman a ____.", options: ["{thing}", "snowball", "boot"], answer: "{thing}", trap: "snowball",
      hint: "Last means at the end. Look at the bottom of the page.",
      why: "The snowballs came first on this page. The last sentence tells what came last.", win: "Yes! That came last on the page." },
    { job: "order", sky: "day", props: ["⛄", "🌤️"], then: ["💧"],
      lines: ["The sun came out.", "The snowman got small.", "{buddy} said, \"We can make a new one!\""],
      ask: "What happened on this page? Drag the three cards into order.", events: ["The sun came out", "The snowman got small", "{buddy} had a new idea"], trap: [0, 2, 1],
      hint: "Read the page from top to bottom. The top comes first.",
      why: "The snowman got small before the friend had the idea. Go from the top of the page to the bottom.", win: "Yes! That is the order it happened in." },
    { job: "order", sky: "sunset", props: ["🌇", "❄️"], then: ["⛄"],
      ask: "The whole story got mixed up! Drag the four parts into order, from the beginning to the end.",
      events: ["{hero} woke up and saw snow", "The friends made a snowman", "The sun came out", "The snowman got small"], trap: [1, 0, 2, 3] },
  ],
}));
