// Story Mole: Draw the Map. Skill 2.OA.A.1-3. Draw a bar diagram that shows the story, then solve.
// The known slip: 62 and 35 drawn as two parts and added.
Sidekick.game(Sidekick.shell({
  shell: "storymole",
  title: "Story Mole: Draw the Map",
  emoji: "🗺️",
  premise: "Every story needs a map! Hang all of them on the long tunnel and the parts below. Then dig the ?.",
  outro: "All of them on top, the parts below. The two parts are as long as the whole.",
  sky: "fall",
  hint: "Which number is all of them? That one goes on the long tunnel.",
  tag: "bars_do_not_match_the_story",
  rounds: [
    { kind: "map", a: 62, b: 35, op: "rest", cards: [["🧒", 62, "kids in all"], ["👧", 35, "are girls"], ["👦", "?", "are boys"]],
      ask: "62 kids in all. 35 are girls. The rest are boys. Map it!", no: "97 kids? The story says 62 in all!" },
    { kind: "map", a: 28, b: 24, op: "all", cards: [["🌷", 28, "red tulips"], ["🌷", 24, "pink tulips"], ["🌷", "?", "in the garden"]],
      ask: "28 red tulips and 24 pink ones. How many in the garden?", no: "The garden has both kinds! So the ? is the long one." },
    { kind: "map", a: 51, b: 28, op: "rest", line: "28 + 23 = 51", cards: [["🥚", 28, "eggs so far"], ["🥚", "?", "to go"], ["🥚", 51, "fill the box"]],
      ask: "28 + ? = 51. Draw the map for this line!", no: "28 is a part of 51. So 51 goes on top!" },
    { kind: "map", a: 50, b: 14, op: "rest", line: "50 − 14 = 36", cards: [["🎈", 50, "balloons"], ["🎈", 14, "went pop"], ["🎈", "?", "still fly"]],
      ask: "50 balloons. 14 went pop! How many still fly?", no: "64 balloons? There were only 50!" },
    { alt: [
      { kind: "map", a: 81, b: 39, op: "rest", cards: [["🧦", 81, "socks in all"], ["🧦", 39, "are clean"], ["🧦", "?", "are muddy"]],
        ask: "81 socks in all. 39 are clean. The rest are muddy. Map it!" },
      { kind: "map", a: 36, b: 47, op: "all", cards: [["🍓", 36, "in the bowl"], ["🍓", 47, "in the bag"], ["🍓", "?", "for the party"]],
        ask: "36 strawberries in a bowl, 47 in a bag. How many for the party?" },
      { kind: "map", a: 74, b: 26, op: "rest", line: "26 + 48 = 74", cards: [["🥕", 26, "dug up"], ["🥕", "?", "still in the dirt"], ["🥕", 74, "carrots in all"]],
        ask: "26 + ? = 74. Draw the map for this line!" }
    ] }
  ],
}));
