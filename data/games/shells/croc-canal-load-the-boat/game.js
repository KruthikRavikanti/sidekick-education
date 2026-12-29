// Croc Canal: Load the Boat. Skill 2.NBT.A.4-2. Use >, = and < with three-digit numbers.
// The known slip: the sign read or written the other way round.
Sidekick.game(Sidekick.shell({
  shell: "crocgate",
  title: "Croc Canal: Load the Boat",
  emoji: "🚢",
  premise: "Pickle's mouth is stuck! Load the other boat with fish until the sign is true.",
  outro: "Read the sign: the wide side is always at the bigger number.",
  place: "market",
  hint: "Find the wide side of the mouth. That side needs more fish.",
  tag: "reverses_the_sign",
  rounds: [
    { kind: "load", a: 730, sign: ">", ask: "Her mouth is stuck at 730! Load your boat with less." },
    { kind: "load", a: 562, sign: "<", start: 500, ask: "Stuck the other way! Five crates are tied on. Add more." },
    { kind: "load", a: 406, sign: "=", ask: "Two level lines! Load your boat so it is true." },
    { kind: "jaw", rows: [[518, 581], [730, 703]], hide: true, ask: "Now you make the signs! The crocs hide and wait." },
    { alt: [
      { kind: "jaw", rows: [[409, 490], [655, 655]], hide: true, ask: "Last boats of the day. Set both signs!" },
      { kind: "jaw", rows: [[862, 826], [317, 371]], hide: true, ask: "Last boats of the day. Set both signs!" },
      { kind: "jaw", rows: [[204, 204], [598, 601]], hide: true, ask: "Last boats of the day. Set both signs!" }
    ] }
  ],
}));
