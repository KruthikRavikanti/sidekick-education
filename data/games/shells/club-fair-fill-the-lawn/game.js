// Club Fair: Fill the Lawn. Skill 8.SP.A.4-1. Make a two-way frequency table: joint counts inside, totals at the ends.
// The known slip: totals in the inside cells, or adding along the other line.
Sidekick.game(Sidekick.shell({
  shell: "clubfair",
  title: "Club Fair: Fill the Lawn",
  emoji: "📣",
  premise: "The school lawn is a giant two-way table. Hang each number where those kids really stand.",
  outro: "Two facts pick a spot inside. One fact is a total, and totals live at the ends.",
  hint: "Does the number have one fact or two? Two facts go inside. One fact is a total.",
  tag: "totals_inside",
  rounds: [
    { club: ["Nap Club", "😴"], cols: ["in Nap Club", "not in it"], table: [12, 8, 4, 6], cards: [["r1"], ["r2"], ["c1"], ["c2"]], trap: ["c1", "c2", "r1", "r2"],
      why: "Add across for a row and down for a column. These went the other way.", win: "12 + 8 across is 20. 12 + 4 down is 16. Same kids, two ways to add." },
    { club: ["Toast Club", "🍞"], cols: ["in Toast Club", "not in it"], table: [9, 6, 0, 15], cards: [["a", "9 eighth graders joined Toast Club."], ["b", "6 eighth graders walked right past it."], ["c", "Not one 7th grader joined. That is a 0."], ["d", "15 seventh graders did not join."]], trap: ["a", "c", "b", "d"],
      why: "Each card has a grade and a yes or no. Match both.", win: "Each spot holds the kids with both facts. Zero kids is a real count." },
    { club: ["Sock Swap", "🧦"], cols: ["in Sock Swap", "not in it"], table: [7, 11, 6, 6], cards: [["r1", "18 eighth graders came in all."], ["a", "7 of the 8th graders joined Sock Swap."], ["c1", "Sock Swap has 13 members in all."], ["b"], ["c"]], trap: ["a", "r1", "c1", "b", "c"],
      win: "18 is the whole row. 7 are inside, so the other 11 did not join." },
    { club: ["Loud Chess", "♟️"], rows: ["takes the bus", "no bus"], cols: ["in Loud Chess", "not in it"], table: [11, 14, 7, 8], cards: [["all", "40 kids came to the fair."], ["c1", "18 kids joined Loud Chess."], ["a", "11 kids joined and take the bus."], ["r1", "25 kids take the bus."], ["c"], ["b"]], trap: ["all", "a", "c1", "r1", "c", "b"],
      win: "18 members, 11 on the bus. So 7 members do not take the bus." },
    { alt: [
      { club: ["Cloud Watching", "☁️"], rows: ["has a dog", "no dog"], cols: ["in the club", "not in it"], table: [9, 13, 6, 12], cards: [["r1", "22 kids have a dog."], ["c1", "15 kids joined Cloud Watching."], ["a", "9 kids have a dog and joined."], ["b"], ["c"], ["d"]], trap: ["a", "c1", "r1", "b", "c", "d"] },
      { club: ["Yo-Yo Club", "🪀"], rows: ["plays music", "no music"], cols: ["in the club", "not in it"], table: [8, 5, 10, 17], cards: [["c1", "18 kids joined Yo-Yo Club."], ["a", "8 members play music."], ["r1", "13 kids play music in all."], ["b"], ["c"], ["d"]], trap: ["a", "c1", "r1", "b", "c", "d"] },
      { club: ["Tiny Kites", "🪁"], cols: ["in the club", "not in it"], table: [14, 9, 5, 7], cards: [["r1", "23 eighth graders came."], ["b", "9 of the 8th graders did not join."], ["c1", "19 kids joined Tiny Kites."], ["a"], ["c"], ["d"]], trap: ["b", "r1", "c1", "a", "c", "d"] }
    ] }
  ],
}));
