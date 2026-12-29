// The Giant's Shoe Shop: The Right Tool. Skill 2.MD.A.1-1. Choose the best tool for the job. The known slip: a 12-inch ruler for a hallway.
Sidekick.game(Sidekick.shell({
  shell: "giantshoes",
  title: "The Giant's Shoe Shop: The Right Tool",
  emoji: "📏",
  premise: "The giant must measure a pencil, a door and a hallway. Hand him the right tool, please!",
  outro: "Short things: a ruler. Long things and round things: a tape.",
  hint: "How many times would you lay the tool down? Once or twice is best.",
  tag: "uses_a_ruler_for_everything",
  wall: "#2f6b59",
  rounds: [
    { tools: ["hallway", "pencil"] },
    { tools: ["rug", "pencil", "hallway"], rack: ["ruler", "tape", "yardstick"] },
    { tools: ["book", "belly", "door"], rack: ["ruler", "meter stick", "tape"], hint: "Which tool can bend? You need it for round things." },
    { tools: ["playground", "bed", "key"], rack: ["yardstick", "ruler", "tape"] },
    { alt: [{ tools: ["tree", "crayon", "rug"], rack: ["ruler", "meter stick", "tape"] }, { tools: ["door", "hallway", "book"], rack: ["ruler", "tape", "yardstick"] }, { tools: ["pencil", "bed", "belly"], rack: ["tape", "meter stick", "ruler"] }] }
  ],
}));
