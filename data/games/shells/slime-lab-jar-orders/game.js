// Slime Lab: Jar Orders. Skill 5.NF.B.7-3. Word problems: how many jars, or how much in each?
// The known slip: multiplying. 3 tubs with 1/4 in each jar becomes 3 jars, which hold only 3/4 of a tub.
Sidekick.game(Sidekick.shell({
  shell: "slimelab",
  room: "orders",
  title: "Slime Lab: Jar Orders",
  emoji: "🫙",
  premise: "Orders are pouring in! Read each one, set out the jars, and use up every drop of slime.",
  outro: "Small jars mean many jars. Many friends mean small jars.",
  hint: "What does the story tell you: how many jars, or how much in each?",
  tag: "multiplies_not_divides",
  rounds: [
    { order: { tubs: 2, each: 3 }, who: "🐌", ask: "2 tubs of slime. Each snail takes {1/3} of a tub. How many snails?" },
    { order: { part: 2, among: 4 }, who: "🐸", ask: "4 frogs share {1/2} of a tub. How much does each frog get?" },
    { order: { tubs: 3, each: 4 }, who: "👾", ask: "3 tubs of slime. Each robot bug drinks {1/4} of a tub. How many bugs?" },
    { order: { part: 3, among: 2 }, who: "🐙", ask: "2 octopuses share {1/3} of a tub. How much does each one get?" },
    { alt: [
      { order: { tubs: 4, each: 2 }, who: "👻", ask: "4 tubs of slime. Each ghost needs {1/2} of a tub. How many ghosts?" },
      { order: { tubs: 2, each: 5 }, who: "🦆", ask: "2 tubs of slime. Each duck gets {1/5} of a tub. How many ducks?" },
      { order: { part: 2, among: 5 }, who: "🐢", ask: "5 turtles share {1/2} of a tub. How much does each turtle get?" }
    ] }
  ],
}));
