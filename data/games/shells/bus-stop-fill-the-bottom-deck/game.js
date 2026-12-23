// Bus Stop: Fill the Bottom Deck. Skill 1.OA.C.6-2.
// Making ten to add (8 + 5 = 8 + 2 + 3), played on a double-decker bus whose bottom deck holds ten.
// Filling the ten and then still counting all the new riders on top (8 + 5 = 15) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "bus",
  title: "Bus Stop: Fill the Bottom Deck",
  emoji: "🚌",
  premise: "Ten seats downstairs. The rest ride on top!",
  outro: "Fill the ten first. Then count the rest.",
  hint: "Fill the bottom deck first. Who is left rides on top.",
  tag: "splits_the_wrong_number",
  rounds: [
    { on: [8, 5], trap: 15 },
    { on: [9, 4], trap: 14 },
    { on: [7, 6], trap: 16 },
    { on: [8, 7], trap: 17 },
    { alt: [{ on: [9, 6], trap: 16 }, { on: [7, 5], trap: 15 }, { on: [8, 6], trap: 16 }, { on: [6, 7], trap: 17 }, { on: [9, 8], trap: 18 }] },
  ],
}));
