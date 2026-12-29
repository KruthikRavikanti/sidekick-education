// Snake Salon: The Hair Order. Skill 2.MD.A.4-2. Say the difference with its unit. The known slip: a number with no unit.
Sidekick.game(Sidekick.shell({
  shell: "snakesalon",
  title: "Snake Salon: The Hair Order",
  emoji: "🍌",
  premise: "The hair machine needs a number and a unit. Forget the unit and you get bananas!",
  outro: "Always say the number and the unit: 8 cm, 12 inches.",
  hint: "Look at the tape. It says which unit you are counting.",
  tag: "leaves_off_the_unit",
  wall: "#d9cdf2",
  rounds: [
    { order: [20, 12], unit: "cm" },
    { order: [14, 9], unit: "inches" },
    { order: [30, 18], unit: "inches", short: true },
    { order: [25, 16], unit: "cm" },
    { alt: [{ order: [18, 11], unit: "inches" }, { order: [24, 17], unit: "cm" }, { order: [16, 10], unit: "feet" }] }
  ],
}));
