// Tired Bird Air: Every Seat Taken. Skill 6.RP.A.3-5. A part and its percent tell how big the whole is.
// The slip: the missing percent is taken for that many birds. 6 birds are 25%, so 75 more must come.
Sidekick.game(Sidekick.shell({
  shell: "tiredbird",
  title: "Tired Bird Air: Every Seat Taken",
  emoji: "🧳",
  premise: "Some tired birds are on board, and the sign says how full it is. Fill the plane so every seat is taken.",
  outro: "Find out how many one equal part is. Then take as many parts as make 100%.",
  hint: "Every cabin has the same number of seats. How many birds fill one?",
  tag: "one_thing_for_every_percent",
  rounds: [
    { job: "seats", birds: 6, percent: 25, cabins: 4, who: "pigeon" },
    { job: "seats", birds: 12, percent: 30, cabins: 10, who: "duck", ask: "12 ducks got the good seats. That is 30% of the plane. Fill the rest!" },
    { job: "seats", birds: 18, percent: 40, cabins: 5, who: "flamingo", ask: "18 flamingos sit in first class. They are 40% of a full plane. Who else fits?" },
    { job: "seats", birds: 21, percent: 75, cabins: 4, who: "penguin", ask: "21 penguins, first time in the air! That is 75%. Fill the last seats." },
    { alt: [
      { job: "seats", birds: 21, percent: 60, cabins: 5, who: "parrot", ask: "21 parrots are on board, all talking. That is 60%. Fill the plane." },
      { job: "seats", birds: 11, percent: 20, cabins: 5, who: "pigeon", ask: "11 pigeons made it on time. The plane is 20% full. Fill the plane." },
      { job: "seats", birds: 42, percent: 70, cabins: 10, who: "duck", ask: "42 ducks are asleep already. The plane is 70% full. Fill the plane." }] }
  ],
  spares: [
    { job: "seats", birds: 13, percent: 25, cabins: 4, who: "pigeon" },
    { job: "seats", birds: 3, percent: 10, cabins: 10, who: "flamingo", ask: "3 flamingos are on board. That is 10% of the plane. Fill the rest!" },
    { job: "seats", birds: 52, percent: 80, cabins: 5, who: "penguin", ask: "52 penguins are on board. That is 80%. Fill the last seats." }
  ],
}));
