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
    { panels: [{ e: "🌱", t: "Plant a seed." }, { e: "💧", t: "Water it." }, { e: "🌻", t: "It blooms!" }], mix: [3, 1, 2], trap: [1, 3, 2], teachMe: ["No seed, no flower! So plant the seed first.", { at: 1, say: "A dry seed just sleeps. Next, water it." }, { at: 2, say: "Now it can bloom. That is the end!" }] },
    { panels: [{ e: "😴", t: "Wake up." }, { e: "🛁", t: "Take a bath." }, { e: "🎒", t: "Go to school." }], mix: [2, 3, 1], trap: [2, 1, 3], teachMe: ["Nobody takes a bath asleep! Wake up first.", { at: 1, say: "Splash! Next comes the bath." }, { at: 2, say: "All clean. Last, off to school." }] },
    { panels: [{ e: "🥣", t: "Mix the dough." }, { e: "🔥", t: "Bake it." }, { e: "🍪", t: "Cookies are done." }, { e: "😋", t: "Eat one!" }], mix: [4, 2, 1, 3], trap: [1, 3, 2, 4], teachMe: ["The oven needs something to bake. Mix the dough first.", { at: 1, say: "Next, into the oven. Bake it!" }, { at: 3, say: "Cookies! And only now can you eat one." }] },
    { panels: [{ e: "❄", t: "Snow falls." }, { e: "⛄", t: "Build a snowman." }, { e: "🎩", t: "Give him a hat." }, { e: "🌞", t: "He melts." }], mix: [3, 1, 4, 2], trap: [1, 3, 2, 4], teachMe: ["No snow, no snowman. So the snow falls first.", { at: 1, say: "Build him. Now there is a head for the hat!" }, { at: 3, say: "Then the sun comes out. Bye, snowman!" }] },
    { alt: [{ panels: [{ e: "☁", t: "Clouds roll in." }, { e: "🌧", t: "It rains." }, { e: "🌈", t: "A rainbow shines." }, { e: "🛝", t: "We go out to play." }], mix: [2, 4, 1, 3], trap: [2, 1, 3, 4], teachMe: ["Rain lives in clouds. So the clouds come first.", { at: 1, say: "It rains. Rain and sun make a rainbow." }, { at: 3, say: "All dry! Last, we go out to play." }] }, { panels: [{ e: "🍅", t: "Pick a tomato." }, { e: "🔪", t: "Cut it up." }, { e: "🍝", t: "Cook the pasta." }, { e: "😋", t: "Dinner time!" }], mix: [3, 1, 4, 2], trap: [1, 3, 2, 4], teachMe: ["You can not cut a tomato you do not have. Pick it first!", { at: 1, say: "Cut it up. Then it goes with the pasta." }, { at: 3, say: "Everything is cooked. Dinner time!" }] }, { panels: [{ e: "📚", t: "Pick a book." }, { e: "📖", t: "Read the story." }, { e: "😴", t: "Fall asleep." }, { e: "🌞", t: "Wake up." }], mix: [4, 1, 3, 2], trap: [1, 2, 4, 3], teachMe: ["No book, no story. So pick a book first.", { at: 1, say: "Read it. Yawn! That makes you sleepy." }, { at: 3, say: "Wake up comes after sleep. That is last." }] }] },
  ],
}));
