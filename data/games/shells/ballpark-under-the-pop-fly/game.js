// Ballpark: Under the Pop Fly. Skill 4.OA.A.3-3. Take the big easy steps first, then judge the answer.
// The known slip: taking 264 for 6 × 24 − 4 × 30.
Sidekick.game(Sidekick.shell({
  shell: "ballpark",
  title: "Ballpark: Under the Pop Fly",
  emoji: "🧤",
  premise: "The ball is lost in the fog! Work out about where it lands.",
  outro: "Round each step. Then see where the answer should land.",
  hint: "Do each step with easy numbers. 6 × 24 is about 6 × 25.",
  tag: "accepts_unreasonable_answers",
  time: "dawn",
  rounds: [
    { kind: "catch", sum: "6 × 24 − 4 × 30.", hops: [150, -120], ok: [10, 50], exact: 24, claim: 264, max: 300, step: 10, tip: "6 × 25 = 150|4 × 30 = 120", near: false },
    { kind: "catch", sum: "50 kids ride in vans of 8.", hops: [7], ok: [6, 7], exact: 7, claim: 7, max: 15, step: 1, tip: "6 vans take 48|7 vans take 56", near: true },
    { kind: "catch", sum: "812 − 5 × 39.", hops: [800, -200], ok: [550, 650], exact: 617, claim: 1007, max: 1200, step: 50, tip: "812 is about 800|5 × 40 = 200", near: false },
    { kind: "catch", sum: "3 × 198 + 52.", hops: [600, 50], ok: [600, 700], exact: 646, claim: 646, max: 1000, step: 50, tip: "3 × 200 = 600|52 is about 50", near: true },
    { alt: [
      { kind: "catch", sum: "8 × 49 − 6 × 20.", hops: [400, -120], ok: [250, 310], exact: 272, claim: 512, max: 600, step: 20, tip: "8 × 50 = 400|6 × 20 = 120", near: false },
      { kind: "catch", sum: "4 × 52 + 3 × 99.", hops: [200, 300], ok: [450, 550], exact: 505, claim: 505, max: 1000, step: 50, tip: "4 × 50 = 200|3 × 100 = 300", near: true },
      { kind: "catch", sum: "7 × 61 − 198.", hops: [420, -200], ok: [180, 260], exact: 229, claim: 625, max: 700, step: 20, tip: "7 × 60 = 420|198 is about 200", near: false },
    ] },
  ],
}));
