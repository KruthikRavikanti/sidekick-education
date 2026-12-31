// Gnome Mower: Which Machine? Skill 3.MD.C.7-2. Which math is this: the whole inside, the whole edge, or two sides?
// The known slip: counting the way around in place of the inside. A garden 8 by 5 gets 26 in place of 40.
Sidekick.game(Sidekick.shell({
  shell: "gnomemower",
  title: "Gnome Mower: Which Machine?",
  emoji: "🚜",
  premise: "Read what the neighbor wants and pick a machine. Load just enough for the job, then watch it drive!",
  outro: "All the grass inside is area: 5 rows of 8 is 40 square meters. The edge is only 26 meters.",
  hint: "Is the job on all the grass, or only on the edge? How many in one row, and how many rows?",
  tag: "around_instead_of_inside",
  rounds: [
    { kind: "yard", across: 8, down: 5, want: "mower", trap: "roses", who: "🐇", ask: "Rabbit wants to dance, but the grass is up to her ears!", oops: "Roses only cover the edge: 26. All 40 squares inside are still tall!" },
    { kind: "yard", across: 8, down: 5, want: "roses", trap: "mower", who: "🐈", ask: "Cat naps in this yard every day. Prickly roses would stop him!", oops: "Now the inside is short and cozy. Roses on the edge would stop Cat!" },
    { kind: "yard", across: 9, down: 3, want: "mower", trap: "roses", who: "🐖", ask: "Pig lost his glasses somewhere in the tall grass.", oops: "Roses only cover the edge: 24. The glasses are in the grass inside!" },
    { kind: "yard", across: 9, down: 3, want: "tunnel", trap: "roses", who: "🦔", ask: "Hedgehog walks 9 meters, turns, then 3 more to his house. He hates rain!", oops: "That goes all the way around. Hedgehog only walks two sides!" },
    { alt: [
      { kind: "yard", across: 7, down: 6, want: "mower", trap: "roses", who: "🐭", ask: "The mice play soccer on Sunday, and nobody can find the ball!", oops: "Roses only cover the edge: 26. The field inside is still tall!" },
      { kind: "yard", across: 7, down: 6, want: "roses", trap: "mower", who: "🐔", ask: "Hen's chicks run off every night. Prickly roses would keep them home!", oops: "Now the grass is short and the chicks run faster. Only the edge can stop them!" },
      { kind: "yard", across: 7, down: 5, want: "mower", trap: "roses", who: "🦆", ask: "Duck has a picnic rug as big as the yard. Tall grass tickles!", oops: "Roses only cover the edge: 24. Under the rug it still tickles!" }
    ] }
  ],
  spares: [
    { kind: "yard", across: 6, down: 5, want: "mower", trap: "roses", who: "🐸", ask: "Frog lands anywhere when he hops, and tall grass itches!", oops: "Roses only cover the edge: 22. Frog lands on the inside!" },
    { kind: "yard", across: 8, down: 4, want: "mower", trap: "roses", who: "🐔", ask: "Hen lost an egg. It could be anywhere in the grass!", oops: "Roses only cover the edge: 24. The egg is in the grass inside!" },
    { kind: "yard", across: 7, down: 3, want: "roses", trap: "mower", who: "🐕", ask: "Dog digs holes in here at night. He does not like thorns!", oops: "Now the inside is short, and easy to dig. Roses on the edge would stop Dog!" },
    { kind: "yard", across: 6, down: 2, want: "roses", trap: "mower", who: "🦊", ask: "Fox comes in from every side for the berries. He hates thorns!", oops: "Now the inside is short. Fox still gets in from every side!" },
    { kind: "yard", across: 8, down: 6, want: "tunnel", trap: "roses", who: "🐹", ask: "Hamster goes 8 meters, turns, then 6 more to his house. Hide him!", oops: "That goes all the way around. Hamster only walks two sides!" },
    { kind: "yard", across: 6, down: 4, want: "tunnel", trap: "roses", who: "🐭", ask: "Mouse runs 6 meters, turns, then 4 more to her house. Cat is watching!", oops: "That goes all the way around. Mouse only runs two sides!" }
  ]
}));
