// Ride Gate: Say What It Means. Skill 7.EE.B.4-4. Graph a solution set and say it in words.
// The known slip: the ring filled for t < −4, or the light on the other side. Then the words and the track do not agree.
// One new job a round: the post, then the words, then the ring, then the light.
Sidekick.game(Sidekick.shell({
  shell: "ridegate",
  title: "Ride Gate: Say What It Means",
  emoji: "🪧",
  time: "mint",
  premise: "A rule is only useful if people get it. Light the track, then hang the right words.",
  outro: "The graph, the rule and the words all say the same thing.",
  hint: "Try the border number in the story. Is it allowed?",
  tag: "ring_or_direction",
  rounds: [
    { track: "r ≤ 8", slip: "r ≤ 7", hands: ["post"], tag: "leaves_the_border_out", say: "Drag the post as far as your coins go.", from: 0, to: 12, start: 3, words: "rides", what: "rides you can pay for", bar: [20, 5, 60, "60 coins"], story: "You have 60 coins. Entry is 20, each ride is 5. How many can you ride?", hint: "8 rides cost exactly 60. Can you pay that?", why: "8 rides cost exactly 60. You can pay that, so rider 8 gets in too." },
    { track: "t < −4", slip: "t ≤ −4", hands: ["post", "words"], from: -9, to: 3, start: -1, words: "degrees", what: "the temperature", story: "The ice slide only opens below −4 degrees.", hint: "At −4 it is still closed. Colder is to the left.", why: "\"At most −4\" lets −4 itself in. But at exactly −4 the slide is still closed." },
    { track: "w ≥ 6", slip: "w > 6", hands: ["post", "ring", "words"], from: 0, to: 12, start: 3, words: "weeks", what: "weeks of saving", bar: [10, 5, 40, "pass: 40"], story: "You have 10 coins and save 5 a week. A pass costs 40.", hint: "After 6 weeks you have exactly 40. Is that enough?" },
    { track: "s > 3", slip: "s < 3", say: "Now turn the light too, then hang the words.", from: 0, to: 10, start: 6, words: "stamps", what: "stamps on your card", story: "More stamps than 3 on your card? You get a free ride.", hint: "With exactly 3 stamps you do not get the free ride.", why: "More than 3 stamps means bigger numbers. Those are on the right." },
    { alt: [
      { track: "g ≤ 7", slip: "g < 7", from: 0, to: 12, start: 4, words: "games", what: "games you can pay for", bar: [15, 5, 50, "50 coins"], story: "You have 50 coins. Entry is 15, each game is 5." },
      { track: "d < −2", slip: "d ≤ −2", from: -8, to: 4, start: 0, words: "meters", what: "how high the car is", story: "The tunnel lights go on below −2 meters." },
      { track: "p ≥ 5", slip: "p > 5", from: 0, to: 12, start: 8, words: "people", what: "people in the group", bar: [0, 4, 20, "20 needed"], story: "A group pays 4 each and needs 20 or more." }
    ] }
  ],
}));
