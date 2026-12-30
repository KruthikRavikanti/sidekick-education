// Gnome Mower: Inside or Around? Skill 3.OA.A.3-2. Which math is this: rows, a fence around, or two bunches together?
// The known slip: counting the way around in place of the inside. 7 rows of 8 becomes 7 + 8 + 7 + 8 = 30.
Sidekick.game(Sidekick.shell({
  shell: "gnomemower",
  title: "Gnome Mower: Inside or Around?",
  emoji: "🌷",
  premise: "The neighbors send the gnome strange jobs. Read the story and pick up the tool that fits. Then pull it out over the field.",
  outro: "Rows fill the inside: 7 rows of 8 is 7 × 8 = 56. A fence only goes along the edge.",
  hint: "Who is in the middle? If the middle needs some too, think of rows.",
  tag: "around_instead_of_inside",
  rounds: [
    { kind: "rows", a: 7, b: 8, want: "rows", trap: "fence", who: "🐸", ask: "The frog choir sits in 7 rows of 8. Every frog wants a flower!", oops: "That is only the edge: 30. The frogs in the middle get nothing!" },
    { kind: "rows", a: 7, b: 8, want: "fence", trap: "rows", who: "🐱", ask: "A bed is 7 steps by 8. Cat must stay out! One post for each step.", oops: "That fills the inside with flowers. Cat walks right in!" },
    { kind: "rows", a: 5, b: 9, want: "rows", trap: "fence", who: "🐭", ask: "9 mice sit on each of 5 benches. A flower for every mouse!", oops: "That is only the edge: 28. The mice in the middle get nothing!" },
    { kind: "rows", a: 5, b: 9, want: "vase", trap: "rows", who: "🦉", ask: "Owl got 5 red flowers and 9 yellow ones, all for her table.", oops: "Owl has only two bunches. She needs one vase, not a whole field!" },
    { alt: [
      { kind: "rows", a: 6, b: 8, want: "rows", trap: "fence", who: "🦆", ask: "6 boats go by with 8 ducks in every boat. Each duck gets a flower!", oops: "That is only the edge: 28. The ducks in the middle get nothing!" },
      { kind: "rows", a: 4, b: 9, want: "rows", trap: "fence", who: "🐻", ask: "A marching band is 9 bears wide and 4 bears deep. A flower for each bear!", oops: "That is only the edge: 26. The bears in the middle get nothing!" },
      { kind: "rows", a: 6, b: 7, want: "rows", trap: "fence", who: "🐰", ask: "For 6 days, 7 new rabbits come every day. A flower for each rabbit!", oops: "That is only the edge: 26. The rabbits in the middle get nothing!" }
    ] }
  ],
  spares: [
    { kind: "rows", a: 3, b: 8, want: "rows", trap: "fence", who: "🐨", ask: "3 trees, and 8 koalas sit in every tree. A flower for each koala!", oops: "That is only the edge: 22. The koalas in the middle get nothing!" },
    { kind: "rows", a: 3, b: 7, want: "rows", trap: "fence", who: "🐼", ask: "7 pandas fit in a bus. 3 full buses come. A flower for each panda!", oops: "That is only the edge: 20. The pandas in the middle get nothing!" },
    { kind: "rows", a: 5, b: 6, want: "fence", trap: "rows", who: "🐶", ask: "A bed is 5 steps by 6. Dog must stay out! One post for each step.", oops: "That fills the inside with flowers. Dog walks right in!" },
    { kind: "rows", a: 4, b: 5, want: "fence", trap: "rows", who: "🐔", ask: "Hen eats seeds! The bed is 4 steps by 5. One post for each step.", oops: "That fills the inside with flowers. Hen walks right in!" },
    { kind: "rows", a: 3, b: 9, want: "vase", trap: "rows", who: "🐻", ask: "Bear picks 3 red flowers. Mole brings 9 yellow ones. They share a table.", oops: "These are only two bunches. They need one vase, not a whole field!" },
    { kind: "rows", a: 8, b: 7, want: "vase", trap: "rows", who: "🐹", ask: "8 red flowers and 7 yellow ones came in the mail for Hamster's table.", oops: "These are only two bunches. They need one vase, not a whole field!" }
  ]
}));
