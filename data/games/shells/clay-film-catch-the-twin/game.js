// Clay Film: Catch the Twin. Skill 8.F.A.1-2. Look at one input at a time. Two outputs for one input means it is not a function.
// The known slip: looking across for repeated heights and not up and down.
Sidekick.game(Sidekick.shell({
  shell: "clayfilm",
  title: "Clay Film: Catch the Twin",
  emoji: "🎥",
  premise: "Some films glitch: Smudge shows up twice in one frame. Slide the camera along and catch the twin, if there is one.",
  outro: "One input with two outputs is not a function. Two inputs with the same output is fine.",
  hints: ["Slide to one frame. Count the spots, up and down.", "The same height in two frames is not a twin. Two heights in one frame is."],
  tag: "horizontal_line_test",
  rounds: [
    { kind: "scan", curve: "cup", trap: "clean", ask: "A friend drew this film as a line. Does it play clean, or is there a twin?" },
    { kind: "scan", curve: "arch", trap: 7, ask: "Smudge throws himself like a ball. Does it play clean, or is there a twin?" },
    { kind: "scan", table: [[1, 4], [2, 2], [3, 5], [2, 6], [4, 4]], trap: "clean", ask: "This film came as a list. Does it play clean, or is there a twin?" },
    { kind: "scan", table: [[1, 3], [2, 3], [3, 5], [4, 3], [5, 5]], trap: 2, ask: "Another list. Smudge looks sleepy in it. Clean, or is there a twin?" },
    { alt: [{ kind: "scan", curve: "circle", trap: "clean", ask: "Smudge wants to roll in a circle. Clean, or is there a twin?" }, { kind: "scan", curve: "flat", trap: 4, ask: "The laziest film of all. Clean, or is there a twin?" }, { kind: "scan", curve: "ess", trap: "clean", ask: "Smudge rides a wild slide. Clean, or is there a twin?" }] }
  ],
}));
