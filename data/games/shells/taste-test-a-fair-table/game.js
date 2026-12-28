// Taste Test: A Fair Table. Skill 7.SP.A.1-1. A small sample can speak for everybody if it looks like everybody.
// The known slip: "the soccer team is fine, because it is a lot of people".
Sidekick.game(Sidekick.shell({
  shell: "tastetest",
  title: "Taste Test: A Fair Table",
  emoji: "🍲",
  premise: "The kitchen can ask only a few students what to cook. Seat a table that speaks for the whole school.",
  outro: "A good sample looks like the whole group, only smaller.",
  hint: "Compare the two bars. Every color should take the same share of both.",
  tag: "big_group_is_enough",
  rounds: [
    { kind: "table", rooms: [["Gym", 40, "🌮"], ["Band", 20, "🍜"], ["Art", 20, "🥗"], ["Lab", 20, "🍕"]], seats: 10, ask: "What is for lunch on Friday? Pick 10 tasters who can speak for all 100 students." },
    { kind: "table", rooms: [["Field", 60, "🍔"], ["Choir", 30, "🍣"], ["Library", 30, "🥪"]], seats: 12, start: [8, 0, 0], ask: "Eight Field kids grabbed seats first. Make 12 tasters who speak for all 120." },
    { kind: "table", rooms: [["Gym", 45, "🍕"], ["Band", 30, "🌮"], ["Art", 15, "🍜"], ["Lab", 10, "🥗"]], seats: 20, ask: "Big question: pizza or tacos? Pick 20 tasters who speak for all 100." },
    { kind: "table", rooms: [["Soccer", 50, "🥞"], ["Chess", 25, "🍣"], ["Drama", 25, "🍜"]], seats: 16, start: [16, 0, 0], ask: "The soccer team took all 16 seats! Make it fair for all 100 students." },
    { alt: [
      { kind: "table", rooms: [["Gym", 50, "🍔"], ["Band", 30, "🍕"], ["Art", 10, "🥗"], ["Lab", 10, "🌮"]], seats: 10 },
      { kind: "table", rooms: [["Field", 60, "🥪"], ["Choir", 24, "🍜"], ["Library", 36, "🍣"]], seats: 10, start: [7, 0, 0] },
      { kind: "table", rooms: [["Gym", 48, "🌮"], ["Drama", 32, "🥞"], ["Chess", 16, "🍕"], ["Lab", 24, "🍣"]], seats: 15 }
    ] }
  ],
}));
