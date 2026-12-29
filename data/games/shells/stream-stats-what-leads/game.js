// Stream Stats: What Leads?. Skill 6.EE.C.9-1. One quantity leads, the other depends on it.
// The known slip: wiring them the other way round, as if the hours came from the pay.
Sidekick.game(Sidekick.shell({
  shell: "streamstats",
  title: "Stream Stats: What Leads?",
  emoji: "🎛️",
  premise: "Your tiny channel runs on a homemade rig. Wire it so one thing leads and the other follows.",
  outro: "The independent variable leads. The dependent variable follows it.",
  hint: "Ask which one makes the other one change.",
  tag: "reverses_dependent",
  show: "wire",
  rounds: [
    { scene: "lawn", ind: "hours", dep: "pay", con: "$9 an hour", m: 9, unit: ["h", "$"],
      ask: "Mowing pays $9 an hour. What do you set, and what follows?", slip: "You turned up the pay. The mower did not move." },
    { scene: "fans", ind: "hours live", dep: "followers", con: "20 an hour", m: 20, unit: ["h", ""],
      ask: "Each hour live brings 20 followers. Wire the rig.", slip: "More followers do not add hours to your day." },
    { scene: "road", ind: "time", dep: "distance", con: "50", m: 50, unit: ["h", "mi"], eq: "distance = 50 × time",
      ask: "Put the independent variable on the dial.", slip: "Miles do not make the clock run. Time comes first." },
    { scene: "tacos", ind: "t, tacos", dep: "c, cost", con: "4", m: 4, unit: ["tacos", "$"], eq: "c = 4t",
      ask: "Read the equation. Which letter depends on the other?", slip: "A bigger bill does not cook more tacos." },
    { alt: [
      { scene: "battery", ind: "hours played", dep: "battery left", con: "20% an hour", m: -20, b: 100, unit: ["h", "%"],
        ask: "Playing drains 20% an hour. Wire the rig.", slip: "A low battery did not play the game. You did." },
      { scene: "pool", ind: "minutes", dep: "liters", con: "30", m: 30, unit: ["min", "L"], eq: "liters = 30 × minutes",
        ask: "The hose is running. Wire the rig.", slip: "More liters do not make a minute pass." },
      { scene: "trays", ind: "trays", dep: "cookies", con: "4 per tray", m: 4, unit: ["trays", ""],
        ask: "Every tray holds 4 cookies. Wire the rig.", slip: "Cookies do not bake a tray. Trays come first." }] }
  ],
}));
