// Twin Tails: Fool the Owl. Skill 3.NF.A.3-1. Two fractions are equal when they name the same amount of the same whole, or the same point.
// The known slip: 2/4 and 2/8 look alike, both have 2 dark parts, so they must be equal.
Sidekick.game(Sidekick.shell({
  shell: "twintails",
  title: "Twin Tails: Fool the Owl",
  emoji: "🦝",
  premise: "Raccoon twins play hide and seek with a guard owl. If they match, the owl counts only one!",
  outro: "Same number of parts is not the same amount. Look how big the parts are.",
  hint: "Do not count the rings. Look how much of the tail is dark.",
  tag: "look_alike_is_equal",
  rounds: [
    { paint: [2, 4, 8] },
    { walk: [1, 2, 6],
      hint: "How far along the wall is Rika? Go just as far." },
    { paint: [2, 3, 6], did: 2 },
    { paint: [3, 4, 8], did: 6,
      hint: "Never mind the number of rings. Does the dark part end at the same spot?" },
    { alt: [
      { paint: [3, 5, 10] },
      { paint: [2, 3, 12] },
      { paint: [4, 10, 5] }
    ] }
  ],
  spares: [
    { paint: [1, 2, 10] },
    { paint: [3, 4, 12] },
    { walk: [2, 3, 9], hint: "How far along the wall is Rika? Go just as far." },
    { walk: [3, 4, 8], hint: "How far along the wall is Rika? Go just as far." },
    { paint: [2, 5, 10], did: 2 },
    { paint: [1, 3, 9], did: 1 },
    { paint: [1, 4, 12], did: 3, hint: "Does the dark part end at the same spot on both tails?" },
    { paint: [4, 5, 10], did: 8, hint: "Does the dark part end at the same spot on both tails?" }
  ],
}));
