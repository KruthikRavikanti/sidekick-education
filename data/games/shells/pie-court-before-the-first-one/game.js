// Pie Court: Before the First One. Skill 8.F.B.4-3. Say what the rate and the start mean in the story.
// The slip: reading the start as what the first one costs, so the 40 in y = 25x + 40 pays for the first hour.
Sidekick.game(Sidekick.shell({
  shell: "piecourt",
  title: "Pie Court: Before the First One",
  emoji: "🧽",
  premise: "The judge has a rule, and nobody knows what it means. Fill the pie tubes and roll the crime again.",
  outro: "The number alone is there at 0, before the first one. The number with x comes for each one.",
  hint: "Put 0 in for x. What does the rule say before anything has happened?",
  tag: "start_is_the_first_one",
  rounds: [
    { kind: "replay", who: "gary", b: 6, m: 2, x: ["friend", "friends"], pic: "😮", ask: "Gary told x friends the end of a movie and gets y pies. What do 2 and 6 mean?", start: "before he tells anyone", each: "for each friend" },
    { kind: "replay", who: "lou", thing: "coin", by: 5, b: 4, m: 3, table: true, x: ["hour", "hours"], pic: "🔧", ask: "Lou's bill starts at hour 1. What does he take before the first hour?", start: "before the first hour", each: "for each hour", hint: "One hour is in the 35 already. How much is one hour?", end: "He also ate a pie." },
    { kind: "replay", who: "moe", b: 10, m: -2, rule: "y = 10 − 2x", x: ["sorry", "sorries"], pic: "💐", ask: "Moe says sorry x times. Then y pies are on him. What do 10 and −2 mean?", start: "before the first sorry", each: "after each sorry", hint: "What does the minus sign do to the pies?" },
    { kind: "replay", who: "lou", thing: "coin", b: 8, m: 4, x: ["hour", "hours"], pic: "⏰", ask: "Lou fixes the pie pipes for x hours. It costs y dollars. What do 4 and 8 mean?", start: "just to show up", each: "for each hour", end: "Worth every coin." },
    { alt: [
      { kind: "replay", who: "dana", b: 7, m: 1, rule: "y = 1x + 7", x: ["reply", "replies"], pic: "📧", ask: "Dana hit Reply All. After x replies she has y pies. What do 1 and 7 mean?", start: "just for hitting Send", each: "for each reply" },
      { kind: "replay", who: "ida", b: 9, m: -3, rule: "y = 9 − 3x", x: ["cookie", "cookies"], pic: "🍪", ask: "Ida bakes x cookies to say sorry. Then y pies are on her. What do 9 and −3 mean?", start: "before she bakes", each: "after each cookie" },
      { kind: "replay", who: "gary", by: 2, b: 4, m: 2, table: true, x: ["minute", "minutes"], pic: "⏰", ask: "Gary hums in the elevator. Nobody counted when he got in. How many pies was that?", start: "just for getting in", each: "for each minute" }
    ] }
  ],
  spares: [
    { kind: "replay", who: "dana", b: 2, m: 5, x: ["photo", "photos"], pic: "📱", ask: "Dana showed x vacation photos and gets y pies. What do 5 and 2 mean?", start: "before the first photo", each: "for each photo" },
    { kind: "replay", who: "lou", thing: "coin", b: 5, m: 3, rule: "y = 5 + 3x", x: ["pipe", "pipes"], pic: "🔧", ask: "Lou mends x pie pipes. It costs y dollars. What do 5 and 3 mean?", start: "just to show up", each: "for each pipe" },
    { kind: "replay", who: "ida", b: 9, m: 2, x: ["sock", "socks"], pic: "🧦", ask: "Ida left x socks on the floor and gets y pies. What do 2 and 9 mean?", start: "before the first sock", each: "for each sock" },
    { kind: "replay", who: "gary", b: 8, m: -2, rule: "y = 8 − 2x", x: ["flower", "flowers"], pic: "🌸", ask: "Gary hands out x flowers. Then y pies are on him. What do 8 and −2 mean?", start: "before the first flower", each: "after each flower" },
    { kind: "replay", who: "moe", b: 7, m: -1, rule: "y = 7 − 1x", x: ["door", "doors"], pic: "🚪", ask: "Moe holds x doors open. Then y pies are on him. What do 7 and −1 mean?", start: "before the first door", each: "after each door" }
  ],
}));
