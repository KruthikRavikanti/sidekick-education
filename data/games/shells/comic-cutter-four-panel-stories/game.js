// Comic Cutter: Four-Panel Stories. Skill W.1.3-1.
// Recounting sequenced events: three and then four cut-up pictures go onto a comic page marked First, Next, Then, Last. Then the comic plays itself in that order.
// The known slip: writing events out of order
Sidekick.game(Sidekick.shell({
  shell: "comic",
  title: "Comic Cutter: Four-Panel Stories",
  emoji: "🦊",
  premise: "Four pictures, all mixed up! Lay the story in order and watch it play.",
  outro: "First, next, then, last.",
  hint: "Find the very first thing. Then ask: what happens right after?",
  tag: "events_out_of_order",
  rounds: [
    { panels: [
        { e: "🫘", t: "Plant a seed.", at: "garden", do: "plant" },
        { e: "💧", t: "Water it.", at: "garden", do: "pour", on: "🌱", no: "No seed! I water my own hair!" },
        { e: "🌻", t: "It blooms!", at: "garden", do: "grow", no: "It blooms on my head!" } ],
      mix: [3, 1, 2], trap: [1, 3, 2], end: ["🐝", "Mmm, lunch!"],
      teachMe: ["No seed, no flower! So plant the seed first.", { at: 1, say: "A dry seed just sleeps. Next, water it." }, { at: 2, say: "Now it can bloom. That is the end!" }] },
    { panels: [
        { e: "⏰", t: "Wake up.", at: "bed", do: "wake" },
        { e: "🛁", t: "Take a bath.", at: "bed", do: "bath", no: "Brrr! A bath in my bed!" },
        { e: "🎒", t: "Go to school.", needs: [], at: "school", do: "go", no: "Zzz... bonk! I walk in my sleep." } ],
      mix: [2, 3, 1], trap: [2, 1, 3], end: ["🦆", "Quack! Wait for me!"],
      teachMe: ["Nobody takes a bath asleep! Wake up first.", { at: 1, say: "Splash! Next comes the bath." }, { at: 2, say: "All clean. Last, off to school." }] },
    { panels: [
        { e: "🥣", t: "Mix the dough.", at: "kitchen", do: "mix" },
        { e: "🔥", t: "Bake it.", at: "kitchen", do: "bake", on: "🍪", no: "Poof! I baked nothing." },
        { e: "🍪", t: "Cookies are done.", at: "kitchen", do: "serve", no: "Done? This is goo!" },
        { e: "😋", t: "Eat one!", needs: [2], at: "kitchen", do: "eat", food: "🍪", no: "Chomp! I bit the air!" } ],
      mix: [4, 2, 1, 3], trap: [1, 3, 2, 4], end: ["🐿", "One? I ate ten!"],
      teachMe: ["The oven needs something to bake. Mix the dough first.", { at: 1, say: "Next, into the oven. Bake it!" }, { at: 3, say: "Cookies! And only now can you eat one." }] },
    { panels: [
        { e: "❄", t: "Snow falls.", at: "snow", do: "fall" },
        { e: "⛄", t: "Build a snowman.", at: "snow", do: "build", as: "🥔", no: "No snow! Meet Potato Man." },
        { e: "🎩", t: "Give him a hat.", at: "snow", do: "put", on: "⛄", no: "No snowman? My hat!" },
        { e: "🌞", t: "He melts.", needs: [2], at: "out", do: "melt", on: "⛄", left: "🎩", no: "I am the one who melts!" } ],
      mix: [3, 1, 4, 2], trap: [1, 3, 2, 4], end: ["🐧", "Oh no! My friend!"],
      teachMe: ["No snow, no snowman. So the snow falls first.", { at: 1, say: "Build him. Now there is a head for the hat!" }, { at: 3, say: "Then the sun comes out. Bye, snowman!" }] },
    { alt: [
      { panels: [
          { e: "☁", t: "Clouds roll in.", at: "out", do: "roll" },
          { e: "🌧", t: "It rains.", at: "out", do: "rain", no: "One drop? I need clouds!" },
          { e: "🌈", t: "A rainbow shines.", at: "out", do: "arch", no: "Plop! It fell on my head!" },
          { e: "🛝", t: "We go out to play.", needs: [], at: "out", do: "slide", no: "Splash! It is too wet!" } ],
        mix: [2, 4, 1, 3], trap: [2, 1, 3, 4], end: ["🐸", "More rain, please!"],
        teachMe: ["Rain lives in clouds. So the clouds come first.", { at: 1, say: "It rains. Rain and sun make a rainbow." }, { at: 3, say: "All dry! Last, we go out to play." }] },
      { panels: [
          { e: "🔥", t: "Bake a cake.", at: "kitchen", do: "bake", on: "🍰" },
          { e: "🕯", t: "Put on candles.", at: "kitchen", do: "put", on: "🍰", no: "No cake! Candles on my head!" },
          { e: "💨", t: "Blow them out.", at: "kitchen", do: "blow", on: "🎂", no: "Pfft? There is no candle." },
          { e: "🍰", t: "Eat the cake!", needs: [1], at: "kitchen", do: "eat", no: "Chomp! I bit the air!" } ],
        mix: [3, 1, 4, 2], trap: [1, 3, 2, 4], end: ["🐻", "Is it my birthday too?"],
        teachMe: ["Candles need a cake to stand on. Bake it first!", { at: 1, say: "Put on the candles. Now you can blow them out." }, { at: 3, say: "No more fire. Last, eat the cake!" }] },
      { panels: [
          { e: "📚", t: "Pick a book.", at: "bed", do: "get" },
          { e: "📖", t: "Read the story.", at: "bed", do: "read", as: "🐟", no: "Blub! I am reading a fish." },
          { e: "😴", t: "Fall asleep.", needs: [], at: "night", do: "sleep", no: "Zzz... too soon! Thud!" },
          { e: "🌞", t: "Wake up.", at: "bed", do: "wake", no: "Yawn! I did not sleep at all." } ],
        mix: [4, 1, 3, 2], trap: [1, 2, 4, 3], end: ["📖", "You missed the end!"],
        teachMe: ["No book, no story. So pick a book first.", { at: 1, say: "Read it. Yawn! That makes you sleepy." }, { at: 3, say: "Wake up comes after sleep. That is last." }] }
    ] },
  ],
}));
