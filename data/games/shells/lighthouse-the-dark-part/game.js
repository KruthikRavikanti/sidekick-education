// Lighthouse: The Dark Part. Skill 4.MD.C.7-2. Find the unknown angle when the whole is known.
// The known slip: adds when it should subtract.
Sidekick.game(Sidekick.shell({
  shell: "lighthouse",
  title: "Lighthouse: The Dark Part",
  emoji: "🌟",
  premise: "One light fills part of the corner. Fill the dark part. Do not wake the cat!",
  outro: "The parts fit together to make the whole angle.",
  hint: "Start with the whole angle. Take away the part that is lit.",
  tag: "adds_instead_of_subtracts",
  rounds: [
    { kind: "part", whole: 90, known: [35], trap: 125 },
    { kind: "part", whole: 180, known: [110], trap: 110 },
    { kind: "part", whole: 90, known: [20, 30], trap: 140, fog: true },
    { kind: "part", whole: 360, known: [150, 90], trap: 60, why: "All the parts together make 360°. Take away 150 and 90." },
    { alt: [{ kind: "part", whole: 90, known: [25], trap: 115, fog: true }, { kind: "part", whole: 180, known: [125], trap: 125, fog: true }, { kind: "part", whole: 90, known: [40], trap: 130, fog: true }] }
  ],
}));
