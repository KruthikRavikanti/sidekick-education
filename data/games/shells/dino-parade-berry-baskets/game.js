// Dino Parade: Berry Baskets. Skill 1.NBT.A.1-1. Count to 120 from any number.
// The known slips: 200 after 109, or counting by tens after 100.
Sidekick.game(Sidekick.shell({
  shell: "dinoparade",
  title: "Dino Parade: Berry Baskets",
  emoji: "🧺",
  premise: "Each new dino carries one more berry. Ten berries fill a basket. Ten baskets fill a crate!",
  outro: "After 109 comes 110. Counting goes on and on.",
  hint: "Next means one more berry. Ten berries belong in a basket.",
  tag: "jumps_after_100",
  place: "jungle",
  rounds: [
    { berry: 108, n: 3, trap: ["109", "200", "201"] },
    { berry: 98, n: 3, trap: ["99", "100", "110"] },
    { berry: 100, n: 3, trap: ["110", "120", "130"] },
    { berry: 117, n: 3, trap: ["118", "119", "210"] },
    { alt: [
      { berry: 109, n: 3, trap: ["200", "201", "202"] },
      { berry: 99, n: 3, trap: ["100", "110", "120"] },
      { berry: 108, n: 4, trap: ["109", "200", "201", "202"] }
    ] }
  ],
}));
