// THIS Big: A Towel for a Bus. Skill 2.MD.A.3-2. Estimate in inches, feet, centimeters and meters.
// The mistake: the size in the picture is taken for the size of the real thing.
Sidekick.game(Sidekick.shell({
  shell: "thisbig",
  title: "THIS Big: A Towel for a Bus",
  emoji: "🏖️",
  premise: "A couch, a car and a bus are on holiday. They sent a photo. Pull out a towel for the real one!",
  outro: "Think of the real thing, not of the picture. A real couch is about 6 feet long.",
  hint: "Forget the photo. Think of the real one next to you.",
  tag: "measures_the_picture",
  evening: true,
  rounds: [
    { towel: "couch", photo: [3, "in"] },
    { towel: "car", photo: [5, "cm"] },
    { towel: "crayon", photo: [3, "ft"], hint: "The poster is huge. Would a real crayon be that big?" },
    { towel: "toothbrush", photo: [2, "m"], hint: "Think of the toothbrush in your bathroom." },
    { alt: [{ towel: "bus", photo: [4, "in"] }, { towel: "guitar", photo: [5, "in"] }, { towel: "bed", photo: [10, "cm"] }] }
  ],
  spares: [
    { towel: "bathtub", photo: [2, "in"] },
    { towel: "bus", photo: [8, "cm"] },
    { towel: "pencil", photo: [4, "ft"], hint: "Think of a pencil in your hand." },
    { towel: "shoe", photo: [3, "m"], hint: "Think of a grown-up shoe next to your bed." }
  ],
}));
