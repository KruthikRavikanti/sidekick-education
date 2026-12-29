// Sky Writer: Flocks of Ten. Skill 1.NBT.A.1-3. Geese land on two clouds and the plane writes how many.
// The known slip: writing the digits in the order they are heard.
Sidekick.game(Sidekick.shell({
  shell: "skywriter",
  title: "Sky Writer: Flocks of Ten",
  emoji: "🪿",
  premise: "Geese fly in flocks of ten. Land them on the clouds and the plane writes how many!",
  outro: "Tens go on the left. Ones go on the right.",
  hint: "Flocks of ten go on the left cloud. Single geese go right.",
  tag: "digits_in_heard_order",
  rounds: [
    { tens: 3, ones: 4 },
    { tens: 2, ones: 6, first: "ones" },
    { tens: 5, ones: 0 },
    { tens: 4, ones: 1, first: "ones" },
    { alt: [
      { tens: 3, ones: 5, first: "ones" },
      { tens: 2, ones: 4, first: "ones" },
      { tens: 5, ones: 3, first: "ones" },
    ] },
  ],
}));
