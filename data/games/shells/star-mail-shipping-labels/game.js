// Star Mail: Shipping Labels. Skill 8.EE.A.3-1. Very large and very small numbers as a front number times a power of ten.
// The known slip: stopping one hop early, so the front number is 10 or more.
Sidekick.game(Sidekick.shell({
  shell: "starmail",
  title: "Star Mail: Shipping Labels",
  emoji: "🚀",
  premise: "Space mail only takes short labels. Slide the point until one digit is in front, and let the engine carry the rest.",
  outro: "One digit from 1 to 9 goes in front. The engine counts the hops of the point.",
  hint: "Slide the point until it sits right after the first digit that is not 0.",
  tag: "front_number_ten_or_more",
  rounds: [
    { kind: "write", num: "40000", of: "km around Earth", trap: 3 },
    { kind: "write", num: "45000000", of: "letters this year", trap: 6 },
    { kind: "write", num: "0.00032", of: "m, a grain of star dust", trap: -5 },
    { kind: "write", num: "384000", of: "km to the Moon", trap: 4 },
    { alt: [{ kind: "write", num: "0.0045", of: "m, a tiny screw", trap: -4 }, { kind: "write", num: "6700000", of: "stamps sold", trap: 5 }, { kind: "write", num: "0.000081", of: "m, one thin hair", trap: -6 }] }
  ],
}));
