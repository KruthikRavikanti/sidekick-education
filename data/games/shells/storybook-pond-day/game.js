// Storybook: Pond Day. Skill RL.K.1-1. Ages 5 to 6.
// Who, what and where questions about key details, in a short book the child casts.
// Answering from the picture or from what you already know, not from the story, is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "storybook",
  level: "early",
  title: "Storybook: Pond Day",
  emoji: "📖",
  premise: "Pick who is in your book. Then read each page and answer to turn it.",
  outro: "The answer is in the words of the story. Go back and find it.",
  hint: "Read each sentence again. One of them answers the question.",
  tag: "answers_from_outside_story",
  things: [["kite", "🪁"], ["boat", "⛵"], ["ball", "⚽"]],
  rounds: [
    { sky: "day", props: ["🌞", "🌿", "🦆"], then: ["💧"],
      lines: ["{hero} went to the pond.", "{buddy} came too.", "The sun was hot."],
      ask: "WHERE did {hero} go? Tap the sentence that tells you.", answer: 0, trap: 2,
      hint: "Where means a place. Which sentence names a place?",
      why: "That one is about the sun. Find the sentence that names the place.", win: "Yes! The story says the pond. Turn the page." },
    { sky: "day", props: ["🌞", "🌿"], then: ["👏"],
      lines: ["{hero} had a {thing}.", { kite: "The kite went up, up, up!", boat: "The boat went splash, splash!", ball: "The ball went bounce, bounce!" }, "{buddy} clapped."],
      ask: "WHO clapped? Tap the sentence that tells you.", answer: 2, trap: 0,
      hint: "Who means a person or an animal. Find the word clapped.",
      why: "That one tells what the hero had. Find the sentence with the word clapped.", win: "Yes! The story says who clapped. Turn the page." },
    { job: "word", sky: "day", props: ["🌿", "🪵", "🐸"], then: ["💦"],
      lines: ["A green frog sat on a log.", "The frog jumped in. Splash!", "{hero} laughed."],
      ask: "WHAT did the frog do? Pick the words that finish the sentence.", fill: "The frog ____.", options: ["jumped in", "ate a bug", "went to bed"], answer: "jumped in", trap: "ate a bug",
      hint: "Look at the second sentence again.",
      why: "Frogs do eat bugs, but this story does not say that. The story says the frog jumped in.", win: "Yes! The story says the frog jumped in." },
    { sky: "sunset", props: ["🏠", "🌙"], then: ["🍲"],
      lines: ["The sky got dark.", "{hero} ran home.", "Mom had hot soup.", "{hero} put the {thing} by the door.", "{buddy} went to sleep."],
      ask: "Two sentences tell what {hero} did. Tap them both.", answer: [1, 3], trap: [1, 4] },
  ],
}));
