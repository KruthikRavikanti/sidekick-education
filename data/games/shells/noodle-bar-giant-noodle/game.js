// Noodle Bar: The Giant Noodle. Skill 2.MD.B.5-1. Add and subtract stories with lengths in the same unit, to 100.
// The known slip: the child adds when a piece is cut off, or when the story says "longer".
Sidekick.game(Sidekick.shell({
  shell: "noodlebar",
  title: "Noodle Bar: The Giant Noodle",
  emoji: "🍜",
  premise: "A noodle as long as a bus lies in the street. Make it fit the story, then pull out a box for it!",
  outro: "Ask first: does it get shorter or longer? Then you know what to do.",
  hint: "Will the answer be longer or shorter than the gold noodle?",
  tag: "wrong_math_for_the_story",
  place: "street",
  rounds: [
    { kind: "box", a: 45, b: 18, lay: "side", unit: "feet", pal: "🐐", trap: 63, ask: "A 45 foot noodle! A goat eats 18 feet of it. How long is it now?", why: "The goat ate some. It can not be 63 feet now!" },
    { kind: "box", a: 45, b: 18, lay: "end", unit: "feet", pal: "🐼", trap: 27, ask: "A 45 foot noodle! Panda sticks 18 feet to the end. How long now?", why: "It grew. It was 45 feet already, so 27 is too short!" },
    { kind: "box", a: 52, b: 16, lay: "side", unit: "inches", pal: "🐭", trap: 68, ask: "Gold is 52 inches, 16 inches longer than green. How long is green?", why: "Gold is the longer one. So green can not be 68 inches!" },
    { kind: "box", a: 52, b: 16, lay: "end", unit: "inches", pal: "🐸", trap: 36, ask: "Gold is 52 inches long. Green is 16 inches longer. How long is green?", why: "Green is the longer one. 36 inches is too short!" },
    { alt: [
      { kind: "box", a: 72, b: 25, lay: "side", unit: "feet", pal: "🐧", trap: 97, ask: "A 72 foot noodle! 25 feet lie on the street. How much hangs above?", why: "Some of the 72 feet lie on the street. 97 is too much!" },
      { kind: "box", a: 58, b: 34, lay: "end", unit: "feet", pal: "🦆", trap: 24, ask: "Gold is 58 feet. Green is 34 feet longer. How long is green?", why: "Green is the longer one. 24 feet is too short!" },
      { kind: "box", a: 81, b: 36, lay: "side", unit: "centimeters", pal: "🐭", trap: 117, ask: "An 81 cm noodle! Mouse cuts off 36 cm for a bed. How long is it now?", why: "A piece came off. It can not be 117 cm now!" }
    ] }
  ],
  spares: [
    { kind: "box", a: 58, b: 34, lay: "side", unit: "feet", pal: "🦆", trap: 92, ask: "Gold is 58 feet. Green is 34 feet. How much longer is gold?", why: "Gold is only 58 feet long. It can not be 92 feet longer!" },
    { kind: "box", a: 54, b: 21, lay: "side", unit: "feet", pal: "🐷", trap: 75, ask: "A 54 foot noodle! Pig eats 21 feet of it. How long is it now?", why: "Pig ate some. It can not be 75 feet now!" },
    { kind: "box", a: 47, b: 19, lay: "side", unit: "inches", pal: "🐰", trap: 66, ask: "Gold is 47 inches, 19 inches longer than green. How long is green?", why: "Gold is the longer one. So green can not be 66 inches!" },
    { kind: "box", a: 39, b: 22, lay: "end", unit: "feet", pal: "🐻", trap: 17, ask: "A 39 foot noodle! Bear sticks 22 feet to the end. How long now?", why: "It grew. It was 39 feet already, so 17 is too short!" },
    { kind: "box", a: 35, b: 24, lay: "end", unit: "inches", pal: "🐢", trap: 11, ask: "Gold is 35 inches long. Green is 24 inches longer. How long is green?", why: "Green is the longer one. 11 inches is too short!" }
  ],
}));
