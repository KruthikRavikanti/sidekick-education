// Snake Salon: The Extra Scarf. Skill 2.MD.A.4-1. Measure two things and find the difference. The known slip: adding the lengths.
Sidekick.game(Sidekick.shell({
  shell: "snakesalon",
  title: "Snake Salon: The Extra Scarf",
  emoji: "🧣",
  premise: "The short snake wants to be as long as her friend. Knit a scarf for the extra part!",
  outro: "How much longer? Take the short length away from the long one.",
  hint: "Start at the short nose. Stop at the long nose. Count the inches between.",
  tag: "adds_the_lengths",
  wall: "#bcd7f0",
  rounds: [
    { scarf: [15, 9], trap: 24 },
    { scarf: [14, 6], trap: 20 },
    { scarf: [18, 7], trap: 25, boxes: true, teach: 1, hint: "The short one is 7. Count up from 7 to 18." },
    { scarf: [13, 9], trap: 22, short: true },
    { alt: [{ scarf: [17, 12], trap: 29 }, { scarf: [16, 9], trap: 25, boxes: true }, { scarf: [19, 11], trap: 30, boxes: true }] }
  ],
}));
