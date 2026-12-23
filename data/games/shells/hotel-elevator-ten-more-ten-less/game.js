// Hotel Elevator: Ten More, Ten Less. Skill 1.NBT.C.5-1.
// Ten more and ten less without counting: the hotel is a hundred chart with ten rooms on a floor.
// The known slip: adding or taking 1 in place of 10
Sidekick.game(Sidekick.shell({
  shell: "hotel",
  title: "Hotel Elevator: Ten More, Ten Less",
  emoji: "🔔",
  premise: "Ten rooms on every floor! Up one floor is 10 more.",
  outro: "10 more changes the floor, not the door.",
  hint: "Ride the elevator one floor. Look: only the tens changed.",
  tag: "adds_one_for_ten",
  rounds: [
    { from: 36, add: 10, trap: 37 },
    { from: 52, add: -10, trap: 51 },
    { from: 18, add: 10, trap: 19 },
    { from: 70, add: -10, trap: 69 },
    { alt: [{ lobby: true, from: 45, add: 10, trap: 46 }, { lobby: true, from: 83, add: -10, trap: 82 }, { lobby: true, from: 9, add: 10, trap: 10 }, { lobby: true, from: 61, add: -10, trap: 60 }] },
  ],
}));
