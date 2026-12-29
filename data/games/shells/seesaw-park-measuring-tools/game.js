// Seesaw Park: What Can We Measure? Skill K.MD.A.1-2. One thing has several measures: how tall, how long, how heavy, how much it holds.
// The known slip: naming its color or its shape, which give no number.
Sidekick.game(Sidekick.shell({
  shell: "seesawpark",
  title: "Seesaw Park: What Can We Measure?",
  emoji: "🪣",
  premise: "Lost things sit on the old stump. Drag tools onto them. Which tools can give a number?",
  kind: "tools",
  mood: "noon",
  outro: "One thing can be tall, long, heavy, and hold a lot.",
  hint: "Try a tool. If it gives a number, it measures!",
  tag: "names_color_not_a_measure",
  rounds: [
    { thing: "bucket", need: ["tall", "heavy", "holds"], not: ["color"] },
    { thing: "book", need: ["tall", "long", "heavy"], not: ["color", "holds"] },
    { thing: "backpack", need: ["tall", "heavy", "holds"], not: ["color", "name"] },
    { thing: "melon", need: ["long", "heavy"], not: ["pretty", "holds", "color"] },
    { alt: [
      { thing: "teapot", need: ["tall", "heavy", "holds"], not: ["color", "pretty"] },
      { thing: "boot", need: ["tall", "long", "heavy"], not: ["color", "name"] },
      { thing: "drum", need: ["tall", "heavy"], not: ["color", "pretty", "name"] }
    ] }
  ],
}));
