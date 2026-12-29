// Track Meet: Spot the Loner. Skill 6.SP.A.2-2. Data can have clusters, empty stretches and outliers.
// The known slip: ignoring the outlier, or saying there is none.
Sidekick.game(Sidekick.shell({
  shell: "trackmeet",
  title: "Track Meet: Spot the Loner",
  emoji: "🚁",
  premise: "From above, the whole field makes sense. Mark the clusters, the empty stretches and the outlier.",
  outro: "Clusters, empty stretches and outliers tell you what a list of numbers hides.",
  hint: "Look for groups first. Then look for anyone far from all the groups.",
  tag: "ignores_outlier",
  rounds: [
    { kind: "tags", name: "test scores", vals: [70, 72, 75, 75, 78, 80, 98], lo: 66, hi: 102, tick: 5, segs: [["car", 70, 80], ["weed", 82, 96], ["heli", 98, 98]], props: ["car", "weed", "heli"], trap: { car0: 75, weed0: 89 } },
    { kind: "tags", name: "pets at home", vals: [1, 1, 2, 2, 2, 3, 8, 9, 9, 10], lo: 0, hi: 11, tick: 1, segs: [["car", 1, 3], ["weed", 4, 7], ["car", 8, 10]], props: ["car", "car", "weed", "heli"], trap: { car0: 2, weed0: 5.5, heli0: 9 }, ask: "Mark what you see. One prop may not be needed.", hint: "8, 9, 9 and 10 stand together. Is that a group or one loner?", why: "8, 9, 9 and 10 stand together. That is a second cluster, not an outlier." },
    { kind: "tags", name: "lap times in seconds", vals: [12, 41, 42, 42, 44, 45, 46], lo: 8, hi: 50, tick: 5, segs: [["heli", 12, 12], ["weed", 14, 39], ["car", 41, 46]], props: ["car", "weed", "heli"], trap: { car0: 43, weed0: 26 }, hint: "An outlier can be on the low side too." },
    { kind: "tags", name: "bus riders by age", vals: [10, 11, 11, 12, 13, 24, 25, 25, 26, 48], lo: 6, hi: 52, tick: 10, segs: [["car", 10, 13], ["weed", 15, 22], ["car", 24, 26], ["weed", 28, 46], ["heli", 48, 48]], props: ["car", "car", "weed", "weed", "heli"], trap: { car0: 11, weed0: 19, car1: 25 }, ask: "This one has five things to mark. Find them all.", hint: "Two groups, two empty stretches and one loner." },
    { alt: [
      { kind: "tags", name: "goals in a season", vals: [3, 4, 4, 5, 6, 6, 21], lo: 0, hi: 24, tick: 5, segs: [["car", 3, 6], ["weed", 7, 20], ["heli", 21, 21]], props: ["car", "car", "weed", "heli"], trap: { car0: 4, weed0: 14 }, ask: "Mark what you see. One prop may not be needed." },
      { kind: "tags", name: "minutes late", vals: [2, 3, 3, 4, 15, 16, 16, 17, 18], lo: 0, hi: 22, tick: 5, segs: [["car", 2, 4], ["weed", 5, 14], ["car", 15, 18]], props: ["car", "car", "weed", "heli"], trap: { car0: 3, weed0: 10, heli0: 16 }, ask: "Mark what you see. One prop may not be needed." },
      { kind: "tags", name: "shoe sizes", vals: [1, 7, 7, 8, 8, 9, 9], lo: 0, hi: 11, tick: 1, segs: [["heli", 1, 1], ["weed", 2, 6], ["car", 7, 9]], props: ["car", "car", "weed", "heli"], trap: { car0: 8, weed0: 4 }, ask: "Mark what you see. One prop may not be needed." }] }
  ],
}));
