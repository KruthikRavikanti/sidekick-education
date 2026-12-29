// Beetle Museum: Back to Bed. Skill 3.MD.B.4-2.
// The known slip: orders by bottom number.
Sidekick.game(Sidekick.shell({
  shell: "beetlemuseum",
  title: "Beetle Museum: Back to Bed",
  emoji: "🪲",
  velvet: "green",
  premise: "The beetles got loose at night! Put every beetle back above its length before the doors open.",
  outro: "1/4 is shorter than 1/2. Each mark on the line is a length.",
  hint: "Count the equal parts from 0. One part of four is 1/4.",
  tag: "orders_by_bottom_number",
  rounds: [
    { plot: 4, tags: ["1/2", "1/4", "1", "3/4"], trap: [1, 2, 4, 3] },
    { plot: 4, show: ["1/4", "1/2", "3/4", "1"], pins: ["1/2", "3/4", "1/2", "1", "1/4"], crown: "most", trap: [1, 3, 1, 4, 2, 1] },
    { plot: 4, tags: ["3/4", "1/4", "1/2"], pins: ["1/4", "3/4", "1/4", "1/2"], trap: [3, 2, 1, 2, 3, 2, 1] },
    { plot: 4, top: 2, show: ["1/2", "1", "1 1/2"], pins: ["1 1/4", "3/4", "1 1/2", "1 3/4", "3/4"], crown: "longest", trap: [6, 3, 5, 7, 3, 7], why: "1 1/4 is before 1 1/2. One fourth is less than one half." },
    { alt: [
      { plot: 4, tags: ["1/2", "3/4", "1/4"], pins: ["3/4", "1/4", "1/2", "3/4"], crown: "most", trap: [1, 3, 2, 3, 2, 1, 3, 3] },
      { plot: 4, top: 2, tags: ["1 1/2", "1/2", "1/4"], pins: ["1/4", "1 1/2", "1/4"], crown: "most", trap: [6, 1, 2, 2, 6, 2, 2] },
      { plot: 4, tags: ["1/4", "1", "1/2"], pins: ["1", "1/4", "1/2", "1/2"], crown: "most", trap: [2, 4, 1, 4, 2, 1, 1, 1] },
    ] },
  ],
}));
