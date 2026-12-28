// Go Viral: Count the Views. Skill 6.EE.A.1-2. In an expression the power belongs to one number and is worked out first.
// The known slip: using the exponent after adding or multiplying, so 2 + 3^2 x 4 becomes 100.
Sidekick.game(Sidekick.shell({
  shell: "govival",
  title: "Go Viral: Count the Views",
  emoji: "💗",
  premise: "The view counter is a mess of numbers. Melt it down to one, step by step.",
  outro: "Powers first, then times, then plus and minus.",
  hint: "The small number belongs only to the number it sits on. Start there.",
  tag: "exponent_after_the_rest",
  rounds: [
    { expr: [2, "+", [3, 2]], order: [2, 1], slip: [1, 2], is: 11 },
    { expr: [2, "+", [3, 2], "×", 4], order: [2, 3, 1], slip: [1, 2, 3], is: 38 },
    { half: 3 },
    { expr: [2, "×", [5, 2], "−", 10], order: [2, 1, 3], slip: [1, 2, 3], is: 40 },
    { alt: [
      { expr: [1, "+", [2, 3], "×", 4], order: [2, 3, 1], slip: [1, 2, 3], is: 33 },
      { expr: [3, "+", [4, 2], "×", 2], order: [2, 3, 1], slip: [1, 2, 3], is: 35 },
      { expr: [5, "×", [2, 3], "−", 6], order: [2, 1, 3], slip: [1, 2, 3], is: 34 }
    ] }
  ]
}));
