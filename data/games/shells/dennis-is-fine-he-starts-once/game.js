// Dennis Is Fine: He Starts Once. Skill 7.NS.A.3-1. Stories with all four operations on rational numbers, on both sides of 0.
// The mistake: the start is multiplied (or shared) too. 8 m, then 2.5 m down 4 times: (8 - 2.5) × 4 = 22 and not 8 - 10 = -2.
Sidekick.game(Sidekick.shell({
  shell: "dennisisfine",
  title: "Dennis Is Fine: He Starts Once",
  emoji: "🎬",
  premise: "Dennis falls off buildings for a living, in his armchair. Haul the mattress to where he really lands.",
  outro: "The start happens once. Only the change repeats, so multiply that first.",
  hint: "Work out all the falls together first. Then go that far from where he starts.",
  tag: "start_goes_in_every_time",
  rounds: [
    { job: "fall", s: 8, c: -2.5, t: 4 },
    { job: "fall", s: -4, c: -1.5, t: 3 },
    { job: "share", s: 6, all: -18, t: 4 },
    { job: "fall", s: -7.5, c: 2.5, t: 4 },
    { alt: [
      { job: "fall", s: 7.5, c: -3, t: 4 },
      { job: "fall", s: 4.5, c: -1.5, t: 5 },
      { job: "fall", s: 3.5, c: -2.5, t: 3 }
    ] }
  ],
  spares: [
    { job: "fall", s: 9, c: -3.5, t: 3 },
    { job: "fall", s: -3, c: -2.5, t: 2 },
    { job: "fall", s: -5, c: 1.5, t: 4 },
    { job: "fall", s: -9, c: 3.5, t: 3 },
    { job: "share", s: 5, all: -14, t: 2 },
    { job: "share", s: 10, all: -22, t: 4 }
  ]
}));
