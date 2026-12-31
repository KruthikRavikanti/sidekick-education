// Lights Out Lane: Build It, Light It. Skill 3.NF.A.1-2. A fraction a/b is a copies of 1/b: the bottom number counts ALL the parts.
// The known slip: 3/4 read as "3 and 4", three lit rooms and four dark ones.
Sidekick.game(Sidekick.shell({
  shell: "lightsoutlane",
  title: "Lights Out Lane: Build It, Light It",
  emoji: "🌙",
  premise: "Moon needs a house to sleep on. Build it room by room, then pull the lamp chains!",
  outro: "The bottom number counts all the parts. The top number says how many of them.",
  hint: "The bottom number is ALL the rooms, lit and dark together.",
  tag: "three_and_four",
  rounds: [
    { light: [3, 4] },
    { light: [2, 5] },
    { copies: [5, 8] },
    { fix: [2, 6], hint: "Count ALL the rooms. How many should there be?" },
    { alt: [{ light: [5, 6] }, { light: [3, 7] }, { light: [3, 8] }] },
  ],
  spares: [{ light: [3, 3], hint: "How many rooms in all? How many of them are lit?" }, { fix: [3, 5], hint: "Count ALL the rooms. How many should there be?" }, { light: [1, 3] }, { light: [4, 5] }, { copies: [4, 6] }, { copies: [3, 10] }],
}));
