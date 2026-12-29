// Club Fair: Fair Shares. Skill 8.SP.A.4-2. Use relative frequencies to see if two things are associated.
// The known slip: comparing the counts instead of the shares.
Sidekick.game(Sidekick.shell({
  shell: "clubfair",
  title: "Club Fair: Fair Shares",
  emoji: "🗞️",
  premise: "The school paper needs a true headline. Pull both groups to 100%, then compare the shares.",
  outro: "Groups have different sizes. Compare percents, not counts, to see if there is a link.",
  hint: "Pull both banners to the same pole. Then look at where the balloons stop.",
  tag: "compares_counts",
  rounds: [
    { club: ["Nap Club", "😴"], share: [[12, 20], [4, 10]], end: "to join.", ask: "Are 8th graders more likely to join Nap Club than 7th graders?", win: "60% and 40%. The shares differ, so grade and Nap Club are linked." },
    { club: ["Toast Club", "🍞"], who: ["Cat owners", "Dog owners"], share: [[20, 40], [5, 10]], end: "to join.", ask: "20 cat owners joined Toast Club. Only 5 dog owners did. So?", win: "50% and 50%. Same share, so pets and toast are not linked." },
    { club: ["Loud Chess", "♟️"], who: ["Bus riders", "Walkers"], share: [[9, 30], [8, 10]], load: true, end: "to join.", ask: "9 bus riders and 8 walkers joined Loud Chess. Compare them.", win: "30% and 80%. The smaller count is the bigger share." },
    { club: ["Sock Swap", "🧦"], who: ["Drummers", "Non-drummers"], share: [[6, 8], [9, 12]], load: true, end: "to join.", ask: "6 drummers and 9 others joined Sock Swap. Is there a link?", win: "75% and 75%. Different counts, same share, no link." },
    { alt: [
      { club: ["Cloud Watching", "☁️"], who: ["Early birds", "Night owls"], share: [[12, 40], [6, 10]], load: true, end: "to join.", ask: "12 early birds and 6 night owls joined. Compare them." },
      { club: ["Yo-Yo Club", "🪀"], who: ["Lefties", "Righties"], share: [[4, 5], [14, 35]], load: true, end: "to join.", ask: "4 lefties and 14 righties joined. Compare them." },
      { club: ["Tiny Kites", "🪁"], who: ["Swimmers", "Runners"], share: [[7, 20], [14, 40]], load: true, end: "to join.", ask: "7 swimmers and 14 runners joined. Compare them." }
    ] }
  ],
}));
