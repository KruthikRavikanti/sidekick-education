// Madame Crumb: Everybody Gets a Ticket. Skill 7.SP.A.1-2. Random sampling gives samples you can trust.
// The slip: calling a pick random because nobody looked or planned, when only the nearest people could be picked.
Sidekick.game(Sidekick.shell({
  shell: "madamecrumb",
  title: "Madame Crumb: Everybody Gets a Ticket",
  emoji: "🎟️",
  premise: "The raffle drum draws with its eyes closed. But it can only draw people who have a ticket.",
  outro: "Random does not mean without a plan. It means that everyone has the same chance.",
  hint: "Who can be drawn right now? Is there anybody without a chance?",
  tag: "blind_pick_is_random",
  rounds: [
    { kind: "drum", pick: ["🍲", "🍰"], want: ["soup", "cake"], draw: 5, zones: [{ name: "Door", who: "gggggggg", first: 7 }, { name: "Window", who: "ggggggg", first: 1 }, { name: "Balcony", who: "ggggggg", first: 0 }], ask: "Soup or cake tonight? 5 people will decide for all 22. Who gets a ticket?" },
    { kind: "drum", pick: ["🥁", "🎹"], want: ["drums", "piano"], draw: 7, zones: [{ name: "Door", who: "gggggg", first: 6 }, { name: "Window", who: "ggggggg", first: 1 }, { name: "Back room", who: "ggggggg", first: 0, shut: true }], ask: "Drums or piano tonight? 7 people will decide for all 20. Who gets a ticket?" },
    { kind: "drum", pick: ["🎩", "🧢"], want: ["top hats", "caps"], draw: 5, for: "cooks", zones: [{ name: "Door", who: "gggggg", first: 5 }, { name: "Window", who: "ggcgg", first: 1 }, { name: "Kitchen", who: "cccccc", first: 1 }, { name: "Night shift", who: "cccc", first: 1, shut: true }], ask: "The cooks get new hats. Which ones do the cooks want? Who gets a ticket?", hint: "Whose opinion is the question about? Every one of them needs a chance." },
    { kind: "drum", pick: ["🍵", "🥤"], want: ["tea", "juice"], draw: 7, zones: [{ name: "Door", who: "ggggggg", first: 6, extra: 2 }, { name: "Window", who: "gggggggg", first: 1 }, { name: "Balcony", who: "gggggggg", first: 1 }], ask: "Tea or juice? 7 people decide for all 23. Somebody already took extra tickets.", hint: "How many tickets does each person hold? More tickets, more chances." },
    { alt: [
      { kind: "drum", pick: ["🎲", "🎬"], want: ["games", "a movie"], draw: 7, zones: [{ name: "Door", who: "gggggggg", first: 8 }, { name: "Window", who: "gggggg", first: 1 }, { name: "Stairs", who: "gggggg", first: 0 }, { name: "Night shift", who: "gggggg", first: 0, shut: true }], ask: "Games or a movie? 7 people decide for all 26. Who gets a ticket?" },
      { kind: "drum", pick: ["🐟", "🍝"], want: ["fish", "pasta"], draw: 5, zones: [{ name: "Door", who: "gggggg", first: 6, extra: 4 }, { name: "Balcony", who: "ggggggg", first: 1 }, { name: "Back room", who: "gggggggg", first: 0, shut: true }], ask: "Fish or pasta? 5 people decide for all 21. Who gets a ticket?" },
      { kind: "drum", pick: ["🎷", "🎻"], want: ["a sax", "a violin"], draw: 5, for: "cooks", zones: [{ name: "Counter", who: "ggggg", first: 4 }, { name: "Kitchen", who: "ccccccc", first: 2 }, { name: "Sofa", who: "gcgg", first: 1 }, { name: "Bakery", who: "ccccc", first: 1, shut: true }], ask: "Music for the kitchen: sax or violin? Ask the cooks. Who gets a ticket?" }] }
  ],
  spares: [
    { kind: "drum", pick: ["🍕", "🌮"], want: ["pizza", "tacos"], draw: 7, zones: [{ name: "Door", who: "ggggggg", first: 6 }, { name: "Window", who: "gggggg", first: 0 }, { name: "Stairs", who: "gggggg", first: 1 }], ask: "Pizza or tacos? 7 people will decide for all 19. Who gets a ticket?" },
    { kind: "drum", pick: ["🪁", "🎈"], want: ["kites", "balloons"], draw: 5, zones: [{ name: "Terrace", who: "gggggggg", first: 7 }, { name: "Window", who: "gggggggg", first: 1 }, { name: "Bakery", who: "gggggggg", first: 1, shut: true }], ask: "Kites or balloons for the party? 5 people decide for all 24. Who gets a ticket?" },
    { kind: "drum", pick: ["🥐", "🥧"], want: ["croissants", "pie"], draw: 5, zones: [{ name: "Door", who: "ggggg", first: 5, extra: 0 }, { name: "Sofa", who: "gggggg", first: 0 }, { name: "Balcony", who: "gggggg", first: 1 }], ask: "Croissants or pie? 5 people decide for all 17. Who gets a ticket?" }
  ],
}));
