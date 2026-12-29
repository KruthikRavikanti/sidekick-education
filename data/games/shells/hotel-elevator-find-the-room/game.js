// Hotel Elevator: Find the Room. Skill 1.NBT.B.2-4.
// The value of each digit in a two-digit number: to find a room the child rides the elevator to the floor (the tens) and walks the hall to the door (the ones).
// The known slip: swapping the tens and the ones (room 74 for room 47)
Sidekick.game(Sidekick.shell({
  shell: "hotel",
  title: "Hotel Elevator: Find the Room",
  emoji: "🐸",
  premise: "Take the snack to the right room! The first digit is the floor.",
  outro: "Tens tell the floor. Ones tell the door.",
  hint: "Room 47: ride up to floor 40, then walk to door 7.",
  tag: "swaps_tens_and_ones",
  rounds: [
    { to: 47, trap: 74 },
    { to: 29, trap: 92, hint: "29 has 2 tens. Ride to floor 20, then to door 9." },
    { to: 60, trap: 6, hint: "60 has 6 tens and no ones. Which floor? Which door?" },
    { to: 83, trap: 38, hint: "83 has 8 tens and 3 ones. First the floor, then the door." },
    { alt: [{ to: 15, trap: 51 }, { to: 72, trap: 27 }, { to: 90, trap: 9 }, { to: 36, trap: 63 }] },
  ],
}));
