// Podcast Poll: One Chair Each. Skill 6.SP.B.5-1. The number of observations is how many pieces of data there are.
// The known slip: adding the data up instead of counting it.
Sidekick.game(Sidekick.shell({
  shell: "podpoll",
  title: "Podcast Poll: One Chair Each",
  emoji: "🪑",
  premise: "Everyone who answered the poll is coming to the studio. Set out one chair for every answer.",
  outro: "The number of observations is how many answers there are, not their sum.",
  hint: "Count the answers. One person, one answer, one chair.",
  tag: "sum_not_count",
  rounds: [
    { kind: "seats", as: "list", name: "Scores our guests gave the show", vals: [5, 7, 7, 8, 9, 10], trap: 46, ask: "These scores came in. How many chairs do we need?" },
    { kind: "seats", as: "list", name: "Pets our guests have", vals: [0, 2, 0, 1, 3, 0, 2, 4], trap: 12, ask: "Guests told us how many pets they have. How many chairs?", hint: "Somebody with 0 pets still needs a chair." },
    { kind: "seats", as: "dots", name: "snacks", vals: [1, 1, 2, 2, 2, 2, 3, 3, 3, 4], trap: 23, ask: "Snacks eaten so far: each dot is one guest. How many chairs?", hint: "Do not read the numbers under the line. Count the dots." },
    { kind: "seats", as: "table", name: "Hours of music a day", vals: [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3], trap: 31, ask: "How many callers answered? Set that many chairs.", hint: "The bottom row says how many callers gave each answer." },
    { alt: [
      { kind: "seats", as: "words", name: "Garden report", text: "We measured the height of 12 plants.|The tallest is 40 cm.", vals: [22, 25, 27, 28, 30, 31, 33, 34, 35, 37, 38, 40], trap: 40, ask: "One chair for each observation. (Yes, for the plants.)" },
      { kind: "seats", as: "dots", name: "songs", vals: [2, 3, 3, 3, 4, 4, 5, 5, 5, 5, 6], trap: 45, ask: "Songs sung in the shower: each dot is one guest. How many chairs?" },
      { kind: "seats", as: "table", name: "Cups of tea a day", vals: [0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4], trap: 21, ask: "How many callers answered? Set that many chairs." }] }
  ],
}));
