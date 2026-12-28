// Ferris Wheel: Ring the Bell. Skill 3.OA.C.7-3. The hard facts: split them into two easy ones.
// The known slip: guessing a fact from nearby, such as 54 for 7 × 8. The puck flies right past.
Sidekick.game(Sidekick.shell({
  shell: "ferriswheel",
  title: "Ferris Wheel: Ring the Bell",
  emoji: "🎡",
  premise: "How many riders fit on the wheel? Set the bell. Then Turbo runs and the puck flies up!",
  outro: "Hard fact? Split it into two easy ones.",
  hint: "Paint 5 cars gold. How many riders is that? Now add the blue cars.",
  tag: "nearby_fact_guess",
  sky: "plum",
  rounds: [
    { cars: [7, 6], trap: 36 },
    { cars: [7, 8], trap: 54 },
    { cars: [9, 6], trap: 56 },
    { cars: [8, 8], trap: 56 },
    { alt: [{ cars: [9, 7], trap: 56 }, { cars: [8, 9], trap: 63 }, { cars: [8, 7], trap: 54 }] }
  ],
}));
