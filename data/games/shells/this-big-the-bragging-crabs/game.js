// THIS Big: The Bragging Crabs. Skill 2.MD.A.3-1. Use benchmark lengths: an inch, a foot, a meter.
// The mistake: the bigger number is taken for the longer one, so 9 inches beat 2 feet.
Sidekick.game(Sidekick.shell({
  shell: "thisbig",
  title: "THIS Big: The Bragging Crabs",
  emoji: "🦀",
  premise: "Every crab says how big his fish was. Pull the claws apart and show it. Then the fish jump in!",
  outro: "Look at the unit, not only the number. 2 feet is longer than 9 inches.",
  hint: "An inch is like a button. A foot is like a big shoe. A yard or a meter is like a bat.",
  tag: "bigger_number_is_longer",
  rounds: [
    { brag: [[9, "in"], [2, "ft"]] },
    { brag: [[3, "ft"], [20, "in"]] },
    { brag: [[40, "cm"], [1, "m"]], teach: 1, hint: "A meter is a long bat. A centimeter is as small as a ladybug." },
    { brag: [[30, "in"], [2, "in"], [1, "ft"]] },
    { alt: [{ brag: [[3, "in"], [2, "ft"], [1, "ft"]] }, { brag: [[1, "m"], [30, "cm"], [6, "cm"]] }, { brag: [[2, "in"], [15, "in"], [3, "ft"]] }] }
  ],
  spares: [
    { brag: [[8, "in"], [3, "ft"]] },
    { brag: [[80, "cm"], [2, "m"]], hint: "A meter is a long bat. A centimeter is as small as a ladybug." },
    { brag: [[2, "ft"], [10, "in"]] },
    { brag: [[50, "cm"], [5, "cm"], [1, "m"]], hint: "A meter is a long bat. A centimeter is as small as a ladybug." },
    { brag: [[1, "ft"], [25, "in"], [3, "in"]] }
  ],
}));
