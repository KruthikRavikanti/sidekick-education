// Honey Hive: A Hundred on the Move. Skill 2.NBT.B.8-2. Adding or taking away 100.
// The known slip: 347 + 100 = 357, the tens digit changes.
Sidekick.game(Sidekick.shell({
  shell: "honeyhive",
  title: "Honey Hive: A Hundred on the Move",
  emoji: "🎈",
  sky: "blossom",
  premise: "Moving day by balloon! A whole hive has 100 bees. Move exactly one hundred.",
  outro: "100 more or less changes the hundreds. Tens and ones stay.",
  hint: "A hive is 100, a comb is 10, a bee is 1. Which one is a hundred?",
  tag: "changes_the_tens_digit",
  rounds: [
    { kind: "move", n: 347, by: 100, ask: "347 bees are home. 100 more move in. How many now?" },
    { kind: "move", n: 815, by: -100, ask: "815 bees are home. 100 fly off to a pear tree. How many now?" },
    { kind: "move", n: 506, by: -100, slip: "ones", ask: "506 bees are home. 100 want a sea view. How many now?" },
    { kind: "move", n: 130, by: -100, ask: "130 bees are home. 100 go to visit Grandma. How many now?" },
    { alt: [
      { kind: "move", n: 609, by: 100, ask: "609 bees are home. 100 more move in. How many now?" },
      { kind: "move", n: 480, by: -100, ask: "480 bees are home. 100 move to the hills. How many now?" },
      { kind: "move", n: 253, by: 100, ask: "253 bees are home. 100 more move in. How many now?" }
    ] }
  ],
}));
