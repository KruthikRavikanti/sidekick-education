// Dewdrop Lock: Turn and Turn Again. Skill 4.MD.C.7-1. When an angle is made of parts side by side, its measure is the sum of the parts.
// The known slip: not seeing the big angle as two parts.
Sidekick.game(Sidekick.shell({
  shell: "dewlock",
  sky: "dawn",
  title: "Dewdrop Lock: Turn and Turn Again",
  emoji: "🌷",
  premise: "One spin, and then one more. Where does the ring stop? Let the drop find out!",
  outro: "Turns side by side add up: 30 and 45 make 75 degrees.",
  hint: "Both parts count. Add them, then spin that far.",
  tag: "misses_a_part",
  rounds: [
    { add: [[30, 45]], step: 15, trap: [45] },
    { add: [[60, 30], [90, 45]], step: 15, trap: [30, 45] },
    { more: [[40, 130]], step: 10, trap: [170], teach: 1, hint: "It starts at 40. How many more degrees to 130?" },
    { add: [[45, 45, 30], [60, 75]], step: 15, trap: [90, 75] },
    { alt: [{ add: [[50, 60], [80, 70]], step: 10, trap: [60, 70] }, { add: [[90, 60, 30], [75, 30]], step: 15, trap: [150, 30] }, { more: [[30, 120], [60, 210]], step: 30, trap: [150, 270] }] }
  ],
}));
