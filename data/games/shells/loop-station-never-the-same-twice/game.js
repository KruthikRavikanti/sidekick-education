// Loop Station: Never the Same Twice. Skill 8.NS.A.1-1. Wrap the digits round a drum. If the rows match at some size, it loops. An irrational number never matches at any size.
// The known slip: saying pi is rational because it equals 3.14.
Sidekick.game(Sidekick.shell({
  shell: "loopstation",
  title: "Loop Station: Never the Same Twice",
  emoji: "📼",
  premise: "Some tapes end. Some loop. A few go on forever and never loop. Wrap each one round the drum to find out.",
  outro: "A decimal that ends or loops is rational. One that never ends and never loops is irrational.",
  hints: ["Try every drum size. Do all the rows ever match?", "A tape that stops has an end. A tape that goes on without matching rows never loops."],
  tag: "pi_is_exactly_3_14",
  rounds: [
    { kind: "rack", tapes: ["3/11", "√2"], trap: ["loop", "end"], ask: "Two tapes with no labels came in. Does each one end, loop, or never loop?" },
    { kind: "rack", tapes: ["0.75", "π"], trap: ["end", "end"], ask: "A baker sold us these two. Does each one end, loop, or never loop?" },
    { kind: "twin", tapes: ["π", "3.14"], trap: 9, ask: "A fan swears that π is exactly 3.14. Play both and find where they part." },
    { kind: "rack", tapes: ["0.1010010001…", "√9", "1/7"], trap: ["never", "never", "loop"], ask: "A box of odd ones. Does each tape end, loop, or never loop?", why: "√9 is exactly 3. A root that comes out even is rational." },
    { alt: [{ kind: "rack", tapes: ["√2", "0.75", "π"], trap: ["never", "end", "end"], ask: "Closing time. File the last three: end, loop, or never loop?" }, { kind: "rack", tapes: ["π", "5/11", "√16"], trap: ["end", "loop", "end"], ask: "Closing time. File the last three: end, loop, or never loop?" }, { kind: "rack", tapes: ["2/3", "√5", "1.25"], trap: ["loop", "end", "end"], ask: "Closing time. File the last three: end, loop, or never loop?" }] }
  ],
}));
