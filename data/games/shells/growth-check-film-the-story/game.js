// Growth Check: Film the Story. Skill 8.F.B.4-2. Write a linear function from a description.
// The known slip: swapping the start and the rate.
Sidekick.game(Sidekick.shell({
  shell: "growthcheck",
  title: "Growth Check: Film the Story",
  emoji: "🕯️",
  premise: "Every story hides a rule. Set how it starts and how it changes, then play the film.",
  outro: "The start stands alone. The change goes with x.",
  hint: "What is there at time 0? What comes back every time?",
  tag: "swaps_start_and_rate",
  rounds: [
    { kind: "write", look: "plant", b: 3, m: 2, top: 18, every: "week", trap: [2, 3], story: "A plant is 3 cm tall. It grows 2 cm each week." },
    { kind: "write", look: "cash", b: 40, m: 25, top: 200, by: [5, 5], every: "hour", trap: [25, 40], story: "A plumber takes $40 to come and $25 for each hour." },
    { kind: "write", look: "candle", b: 20, m: -2, top: 24, every: "hour", trap: [20, 2], story: "A candle is 20 cm tall. It burns down 2 cm each hour." },
    { kind: "write", look: "tank", b: 6, m: 4, top: 32, every: "minute", trap: [4, 6], story: "4 liters run in each minute. There were 6 already." },
    { alt: [{ kind: "write", look: "battery", b: 90, m: -15, top: 100, by: [10, 5], every: "hour", trap: [90, 15], story: "A phone is at 90%. It loses 15% each hour." }, { kind: "write", look: "cash", b: 10, m: 15, top: 100, by: [5, 5], every: "week", trap: [15, 10], story: "You save $15 each week. You had $10 to begin." }, { kind: "write", look: "plant", b: 5, m: 3, top: 24, every: "month", trap: [3, 5], story: "It grows 3 cm each month. It was 5 cm to begin." }] }
  ],
}));
