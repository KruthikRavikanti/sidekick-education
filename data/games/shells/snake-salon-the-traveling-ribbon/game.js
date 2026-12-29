// Snake Salon: The Traveling Ribbon. Skill 1.MD.A.1-2. Compare two lengths with a third object. The known slip: "you can not tell", because they are not side by side.
Sidekick.game(Sidekick.shell({
  shell: "snakesalon",
  title: "Snake Salon: The Traveling Ribbon",
  emoji: "🎀",
  premise: "Shh! Two snakes sleep far apart. A ribbon can travel. Find out who is longest!",
  outro: "A ribbon can compare two things that are far apart.",
  hint: "Pull the ribbon to the first nose. Then carry it to the other snake.",
  tag: "says_you_cannot_tell",
  wall: "#f3c3cf",
  rounds: [
    { ribbon: [40, 56] },
    { ribbon: [52, 44] },
    { ribbon: [56, 40], fixed: 48, teach: 1, hint: "Hold the ribbon next to both snakes. Who is longer than the ribbon?" },
    { ribbon: [48, 52] },
    { alt: [{ ribbon: [56, 52] }, { ribbon: [44, 48] }, { ribbon: [52, 56] }] }
  ],
}));
