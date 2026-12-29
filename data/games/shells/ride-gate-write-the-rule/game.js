// Ride Gate: Write the Rule. Skill 6.EE.B.8-1. Words like at least and less than become a rule with a sign.
// The known slip: h > 48 for "at least 48". The rider who is exactly 48 is left outside, and says so.
Sidekick.game(Sidekick.shell({
  shell: "ridegate",
  title: "Ride Gate: Write the Rule",
  emoji: "🎢",
  time: "golden",
  premise: "Every ride has a rule, but the signs are blank. Set each one before the line gets here.",
  outro: "At least lets the number in. More than does not. The sign shows which side gets in.",
  hint: "Who should get in: bigger or smaller? And what about the number itself?",
  tag: "leaves_out_the_border",
  rounds: [
    { sign: "h ≥ 48", slip: "h > 48", story: "You must be at least 48 inches tall to ride.", what: "height in inches", key: "at least", max: 70, start: 45, test: [40, 48, 58], hint: "Someone who is exactly 48 may ride." },
    { sign: "w < 20", slip: "w > 20", story: "The bag hook holds less than 20 pounds.", what: "weight in pounds", key: "less than", max: 30, start: 15, test: [12, 20, 26], who: "🎒", hint: "20 pounds is already too much." },
    { sign: "h ≤ 54", slip: "h < 54", story: "The baby boats: nobody taller than 54 inches.", what: "height in inches", key: "no taller than", max: 70, start: 40, test: [36, 54, 62], hint: "Someone who is exactly 54 is not taller than 54." },
    { sign: "p > 6", slip: "p ≥ 6", story: "The big raft only leaves with more than 6 people.", what: "people on the raft", key: "more than", max: 12, big: 3, start: 3, test: [3, 6, 9], who: "🛶", hint: "With exactly 6 people, does the raft leave?" },
    { alt: [
      { sign: "h ≥ 52", slip: "h > 52", story: "The drop tower: you need to be 52 inches or taller.", what: "height in inches", key: "at least", max: 70, start: 45, test: [44, 52, 63] },
      { sign: "w ≤ 25", slip: "w < 25", story: "A locker takes at most 25 pounds.", what: "weight in pounds", key: "at most", max: 30, start: 15, test: [14, 25, 28], who: "🎒" },
      { sign: "t < 9", slip: "t ≤ 9", story: "The kids' train is for riders under 9 years old.", what: "age in years", key: "under", max: 15, big: 3, start: 3, test: [6, 9, 12], who: "🎂" }
    ] }
  ],
}));
