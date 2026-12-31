// Endless Otto: Nose to Nose. Skill 4.G.A.1-2. Right, acute and obtuse angles.
// The slip: thinking that longer sides make a bigger angle.
Sidekick.game(Sidekick.shell({
  shell: "endlessotto",
  title: "Endless Otto: Nose to Nose",
  emoji: "🍰",
  premise: "Two sausage dogs lie nose to nose and make a corner. Turn them until the guest fits in.",
  outro: "An angle is how wide it opens. Long sides do not make it bigger.",
  hint: "Turn a dog around the noses. Making the dogs longer does not open the angle.",
  tag: "longer_sides_bigger_angle",
  rounds: [
    { kind: "corner", make: "obtuse", angle: 50, size: 24 },
    { kind: "corner", make: "right", angle: 65, size: 24 },
    { kind: "corner", make: "wider", angle: 45, size: 12, model: { angle: 70, size: 32 } },
    { kind: "corner", make: "acute", angle: 125, size: 36, hint: "Bring the tails closer to each other. Shorter dogs do not help." },
    { alt: [
      { kind: "corner", make: "same", angle: 60, size: 12, model: { angle: 100, size: 32 } },
      { kind: "corner", make: "same", angle: 40, size: 12, model: { angle: 75, size: 28 } },
      { kind: "corner", make: "same", angle: 85, size: 12, model: { angle: 130, size: 32 } }] }
  ],
  spares: [
    { kind: "corner", make: "obtuse", angle: 35, size: 20, win: "Wider than the square box: that is an obtuse angle." },
    { kind: "corner", make: "right", angle: 40, size: 24, win: "The square box fits just right: a right angle." },
    { kind: "corner", make: "acute", angle: 110, size: 40, win: "The square box does not fit in: an acute angle." },
    { kind: "corner", make: "wider", angle: 70, size: 12, model: { angle: 95, size: 32 } },
    { kind: "corner", make: "same", angle: 30, size: 12, model: { angle: 55, size: 28 } }
  ],
}));
