// Ballpark: Out of the Park. Skill 5.NBT.B.5-2. One zero too many is ten times too far.
// The known slip: taking 90,220 for 347 × 26.
Sidekick.game(Sidekick.shell({
  shell: "ballpark",
  title: "Ballpark: Out of the Park",
  emoji: "🚀",
  premise: "Every zero sends the ball ten times as far. Too many? Hello, moon!",
  outro: "Round, multiply the front digits, count the zeros. That checks any product.",
  hint: "Tap both numbers to round them. Then add one zero for each zero you see.",
  tag: "off_by_a_power_of_ten",
  time: "day",
  rounds: [
    // first only round and pull the bat. Lou and his answer come in round 3, so there is one new idea at a time
    { kind: "power", sum: "612 rows of 48 seats.", x: 612, y: 48, trap: 0 },
    { kind: "power", sum: "58 teams with 41 bats each.", x: 58, y: 41, trap: 0 },
    { kind: "power", sum: "347 boxes of 26 balls.", x: 347, y: 26, trap: 0, claim: 90220, near: false, teach: 1, say: "Loud Lou yells an answer. Pull the bat first. Then judge Lou!" },
    { kind: "power", sum: "295 bags of 63 peanuts.", x: 295, y: 63, trap: 0, claim: 18585, near: true },
    { alt: [
      { kind: "power", sum: "423 trays of 78 cups.", x: 423, y: 78, trap: 0, claim: 329940, near: false },
      { kind: "power", sum: "187 buses with 52 fans each.", x: 187, y: 52, trap: 0, claim: 9724, near: true },
      { kind: "power", sum: "2,940 cards in each of 31 cases.", x: 2940, y: 31, trap: 0, claim: 9114, near: false },
    ] },
  ],
}));
