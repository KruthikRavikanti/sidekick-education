// Dino Parade: Paint the Tens. Skill K.CC.A.2-2. Count on past a new ten, from 37 to 43.
// The known slip: 37, 38, 39 and then 30.
Sidekick.game(Sidekick.shell({
  shell: "dinoparade",
  title: "Dino Parade: Paint the Tens",
  emoji: "🎨",
  premise: "The rain washed off some numbers! Paint the tens back on, so the dinos count in order.",
  outro: "After 39 the tens change, and the ones start again at 0.",
  hint: "Say the numbers out loud. After 9 ones, the tens go up by one.",
  tag: "keeps_old_ten",
  place: "canyon",
  rounds: [
    { paint: [37, 42], trap: 3 },
    { paint: [66, 71], trap: 6 },
    { paint: [25, 31], trap: 2 },
    { paint: [79, 85], trap: 7 },
    { alt: [
      { paint: [47, 53], trap: 4 },
      { paint: [58, 64], trap: 5 },
      { paint: [16, 22], trap: 1 }
    ] }
  ],
}));
