// Fizz Lab: Pack the Crate. Skill 4.NF.A.1-1. Multiply top and bottom by the same number and the fraction stays equal.
// The known slip: adding the same number to top and bottom.
Sidekick.game(Sidekick.shell({
  shell: "fizzlab",
  air: "rose",
  title: "Fizz Lab: Pack the Crate",
  emoji: "🍾",
  premise: "Every pack has the same mix. Pack a bigger crate that tastes just the same!",
  outro: "Times the same number, top and bottom: an equal fraction.",
  hint: "How many packs do you need? Count by the bottom number.",
  tag: "adds_the_same_number",
  rounds: [
    { crate: [2, 3], of: 12, trap: 9 },
    { crate: [1, 2], of: 8, trap: 6 },
    { crate: [2, 5], of: 10, trap: 5 },
    { crate: [3, 4], fruit: 9, trap: 6, hint: "Each pack has 3 fruit bottles. How many packs make 9?" },
    { alt: [{ crate: [3, 4], of: 16, trap: 12 }, { crate: [3, 5], of: 15, trap: 10 }, { crate: [5, 6], fruit: 10, trap: 5 }] }
  ],
}));
