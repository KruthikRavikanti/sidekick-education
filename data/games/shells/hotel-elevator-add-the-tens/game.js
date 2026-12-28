// Hotel Elevator: Add the Tens. Skill 1.NBT.C.4-2.
// Adding a multiple of ten to a two-digit number: each ten is one floor up in a hotel laid out as a hundred chart, so the child rides the elevator and the ones stay put.
// The known slip: adding the tens to the ones place (23 + 20 = 25)
Sidekick.game(Sidekick.shell({
  shell: "hotel",
  title: "Hotel Elevator: Add the Tens",
  emoji: "🐻",
  premise: "Add tens by riding up the floors!",
  outro: "Tens go with tens: ride the elevator.",
  hint: "20 is two tens. Ride up two floors.",
  tag: "tens_added_to_the_ones",
  rounds: [
    { from: 23, add: 20, trap: 25 },
    { from: 41, add: 30, trap: 44, hint: "30 is three tens. Ride up three floors." },
    { from: 15, add: 40, trap: 19, hint: "40 is four tens. Ride up four floors." },
    { from: 26, add: 50, trap: 31, hint: "50 is five tens. Ride up five floors." },
    { alt: [{ lobby: true, from: 34, add: 40, trap: 38 }, { lobby: true, from: 12, add: 60, trap: 18 }, { lobby: true, from: 57, add: 30, trap: 60 }, { lobby: true, from: 8, add: 70, trap: 15 }] },
  ],
}));
