// No Reflection: Bed Before Sunrise. Skill 6.NS.C.6-3. Place fractions, also negative ones, on upright and flat number lines.
// The slip: -3/4 is between -3 and -4, because the numbers 3 and 4 are in it. That drawer belongs to Brenda, 412, a light sleeper.
Sidekick.game(Sidekick.shell({
  shell: "standin",
  title: "No Reflection: Bed Before Sunrise",
  emoji: "🦇",
  premise: "The hotel for vampires is a number line full of drawers. Get Viktor into his own bed before the sun is up.",
  outro: "A fraction is one number, not two. Find the whole numbers around it, then count the parts from 0.",
  hint: "Is it less than one whole away from 0, or more?",
  tag: "fraction_between_its_numbers",
  rounds: [
    { bed: [-3, 4] },
    { bed: [-3, 2], across: true },
    { bed: [4, 3], across: true },
    { bed: [-5, 4] },
    { alt: [
      { bed: [-4, 5], across: true },
      { bed: [-4, 3] },
      { bed: [-2, 3], across: true }] }
  ],
  spares: [
    { bed: [-1, 2] },
    { bed: [5, 4] },
    { bed: [3, 4], across: true },
    { bed: [2, 3] }
  ],
}));
