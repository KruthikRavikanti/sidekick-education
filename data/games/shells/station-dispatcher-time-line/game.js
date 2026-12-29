// Station Dispatcher: Hop the Time Line. Skill 3.MD.A.1-3.
// Time problems on a number line: a toy train is wound up for the trip. The child walks the little station along the line, one rail for every 5 minutes, or pulls the train back to when it leaves.
// Counting the posts instead of the rails (one rail short) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "dispatcher",
  title: "Station Dispatcher: Hop the Time Line",
  emoji: "🚉",
  premise: "The toy train is wound up, and the station has legs. Work out where each train will stop.",
  outro: "On a time line every space is the same number of minutes. Count the spaces.",
  hint: "Each rail is 5 minutes. Count the rails, not the posts.",
  tag: "counts_ticks_not_spaces",
  rounds: [
    { leaves: "2:40", trip: 20, to: "Maple Town" },
    { leaves: "7:50", trip: 25, to: "Pine Hill" },
    { find: "leaves", arrives: "4:10", trip: 30, to: "Sandy Bay" },
    { leaves: "10:35", trip: 40, to: "Lake City" },
    { alt: [
      { leaves: "1:45", trip: 35, to: "Sunny Farm" },
      { find: "leaves", arrives: "6:15", trip: 25, to: "Sunny Farm" },
      { leaves: "8:55", trip: 20, to: "Sunny Farm" },
      { find: "leaves", arrives: "12:05", trip: 30, to: "Sunny Farm" },
    ] },
  ],
}));
