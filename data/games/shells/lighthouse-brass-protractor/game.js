// Lighthouse: Brass Protractor. Skill 4.MD.C.6-2. Draw an angle of a given size.
// The known slip: the corner sits at the edge of the protractor instead of the center mark.
Sidekick.game(Sidekick.shell({
  shell: "lighthouse",
  title: "Lighthouse: Brass Protractor",
  emoji: "🌟",
  premise: "A ship is lost in the clouds. Set the brass protractor and shine at the right angle!",
  outro: "Center mark on the corner. Zero on the first ray. Then draw.",
  hints: ["First slide the tool. Its center mark goes on the corner.", "Zero lies on the first ray. Turn the light to your number."],
  tag: "vertex_off_center",
  rounds: [
    { kind: "draw", deg: 60 },
    { kind: "draw", deg: 45 },
    { kind: "draw", deg: 110 },
    { kind: "draw", deg: 70, left: true },
    { alt: [{ kind: "draw", deg: 135 }, { kind: "draw", deg: 35 }, { kind: "draw", deg: 125, left: true }] }
  ],
}));
