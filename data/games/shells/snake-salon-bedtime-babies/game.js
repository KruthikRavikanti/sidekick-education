// Snake Salon: Bedtime for Babies. Skill 2.MD.D.9-1. Measure several things to the nearest inch. The known slip: measuring the same thing two ways.
Sidekick.game(Sidekick.shell({
  shell: "snakesalon",
  title: "Snake Salon: Bedtime for Babies",
  emoji: "💤",
  premise: "Five wiggly babies need a bed. Measure each one and put it over its number!",
  outro: "Measure every baby the same way: tail at 0, nearest inch.",
  hint: "Slide the tail to 0. Which number is nearest to the nose?",
  tag: "measures_inconsistently",
  wall: "#b9c4ee",
  rounds: [
    { babies: [3.1, 4.2, 2.9, 5, 3.2], from: [0, 0, 1, 0, 2], beds: [2, 6], count: 3 },
    { babies: [6, 6.8, 6.2, 4.9], from: [0, 1, 0, 2], beds: [4, 8], count: 6 },
    { babies: [4.1, 3.8, 5.2, 4.3, 2.7], from: [1, 2, 0, 3, 0], beds: [2, 6], count: 4 },
    { babies: [5.3, 2.2, 4.8, 1.9, 5.1], from: [0, 3, 2, 0, 1], beds: [2, 6], count: 5 },
    { alt: [{ babies: [3.3, 5.8, 3.1, 6.1, 2.8], from: [2, 0, 1, 1, 3], beds: [2, 6], count: 6 }, { babies: [2.1, 4.2, 3.9, 1.8, 4.3], from: [3, 0, 2, 1, 3], beds: [2, 6], count: 3 }, { babies: [5.2, 4.8, 3.2, 5.1, 6.3], from: [0, 1, 3, 2, 0], beds: [2, 6], count: 5 }] }
  ],
}));
