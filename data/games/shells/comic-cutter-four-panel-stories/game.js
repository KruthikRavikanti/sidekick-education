// Comic Cutter: Four-Panel Stories. Skill W.1.3-1.
// Recounting sequenced events: three and then four mixed-up comic panels go into a strip marked First, Next, Then, Last.
// The known slip: writing events out of order
Sidekick.game(Sidekick.shell({
  shell: "comic",
  title: "Comic Cutter: Four-Panel Stories",
  emoji: "🦊",
  premise: "Four panels, all mixed up! Put the story in order.",
  outro: "First, next, then, last.",
  hint: "Find the very first thing. Then ask: what happens right after?",
  tag: "events_out_of_order",
  rounds: [
    { panels: [{ e: "🌱", t: "Plant a seed." }, { e: "💧", t: "Water it." }, { e: "🌻", t: "It blooms!" }], mix: [3, 1, 2], trap: [1, 3, 2] },
    { panels: [{ e: "😴", t: "Wake up." }, { e: "🛁", t: "Take a bath." }, { e: "🎒", t: "Go to school." }], mix: [2, 3, 1], trap: [2, 1, 3] },
    { panels: [{ e: "🥣", t: "Mix the dough." }, { e: "🔥", t: "Bake it." }, { e: "🍪", t: "Cookies are done." }, { e: "😋", t: "Eat one!" }], mix: [4, 2, 1, 3], trap: [1, 3, 2, 4] },
    { panels: [{ e: "❄", t: "Snow falls." }, { e: "⛄", t: "Build a snowman." }, { e: "🎩", t: "Give him a hat." }, { e: "🌞", t: "He melts." }], mix: [3, 1, 4, 2], trap: [1, 3, 2, 4] },
    { alt: [{ panels: [{ e: "☁", t: "Clouds roll in." }, { e: "🌧", t: "It rains." }, { e: "🌈", t: "A rainbow shines." }, { e: "🛝", t: "We go out to play." }], mix: [2, 4, 1, 3], trap: [2, 1, 3, 4] }, { panels: [{ e: "🍅", t: "Pick a tomato." }, { e: "🔪", t: "Cut it up." }, { e: "🍝", t: "Cook the pasta." }, { e: "😋", t: "Dinner time!" }], mix: [3, 1, 4, 2], trap: [1, 3, 2, 4] }, { panels: [{ e: "📚", t: "Pick a book." }, { e: "📖", t: "Read the story." }, { e: "😴", t: "Fall asleep." }, { e: "🌞", t: "Wake up." }], mix: [4, 1, 3, 2], trap: [1, 2, 4, 3] }] },
  ],
}));
