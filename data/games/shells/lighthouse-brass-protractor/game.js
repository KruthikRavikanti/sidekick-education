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
    { kind: "draw", deg: 60, load: "🧸", ask: "The teddy bear boat is lost! Shine at 60 degrees." },
    { kind: "draw", deg: 45, load: "🧀", ask: "The cheese boat is lost! Shine at 45 degrees." },
    { kind: "draw", deg: 110, load: "🍪", ask: "The cookie boat is lost! Shine at 110 degrees." },
    { kind: "draw", deg: 70, left: true, load: "🧦", ask: "The sock boat is lost! Shine at 70 degrees." },
    { alt: [{ kind: "draw", deg: 135, load: "🎂", ask: "The cake boat is lost! Shine at 135 degrees." }, { kind: "draw", deg: 35, load: "🎂", ask: "The cake boat is lost! Shine at 35 degrees." }, { kind: "draw", deg: 125, left: true, load: "🎂", ask: "The cake boat is lost! Shine at 125 degrees." }] }
  ],
}));
