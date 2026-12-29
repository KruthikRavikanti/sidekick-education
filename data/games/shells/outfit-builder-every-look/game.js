// Outfit Builder: Every Look. Skill 7.SP.C.8-2. List sample spaces with tables and tree diagrams. The known slip: outcomes that are missing, such as TH next to HT.
Sidekick.game(Sidekick.shell({
  shell: "outfit",
  title: "Outfit Builder: Every Look",
  emoji: "👗",
  premise: "Fashion week. Send every possible look down the runway. Forget one, and somebody walks out with no pants.",
  outro: "A tree or a table lists every outcome once. Multiply the choices to know how many there are.",
  hint: "Give every branch the same choices. Then count the ends.",
  tag: "misses_outcomes",
  rounds: [
    { tree: [["hoodie", "blazer", "puffer"], ["jeans", "tutu"]] },
    { grid: [["tee", "blazer"], ["jeans", "shorts", "skirt", "flares"]], hint: "One cell is one look. An empty cell is a look you forgot." },
    { shoot: [["black", "white"], ["black", "white"]], socks: true, teach: 0, hint: "Left black and right white is one look. Now swap them." },
    { tree: [["hoodie", "tee"], ["joggers", "skirt"], ["boots", "flippers"]] },
    { alt: [{ shoot: [["hoodie", "blazer", "tee"], ["jeans", "tutu"]] }, { shoot: [["puffer", "tee"], ["shorts", "flares", "joggers"]] }, { shoot: [["hoodie", "blazer"], ["skirt", "jeans"], ["skates", "boots"]] }] }
  ],
}));
