// Flag Shop: Big Banners. Skill 5.NF.B.6-1. Story problems with a fraction of a mixed number.
// The known slip: taking the fraction of the last piece only, so half of 2 1/2 comes out as 2 1/4.
Sidekick.game(Sidekick.shell({
  shell: "flagshop",
  title: "Flag Shop: Big Banners",
  emoji: "🎏",
  premise: "Some banners are longer than one flag. Roll paint down every piece, then lay the paint on the strip!",
  outro: "Take the same share of every piece: the whole ones and the part.",
  hints: ["Pull the paint down the same share on every piece.", "Count the pink boxes. Put that many on the strip."],
  tag: "only_the_fraction_part",
  sky: 2,
  rounds: [
    { kind: "banner", whole: 2, a: [1, 2], b: [1, 2], unit: "yard", ask: "The pirate banner is 2 {1/2} yards. Paint {1/2} of it pink!" },
    { kind: "banner", whole: 1, a: [1, 2], b: [2, 3], unit: "yard", ask: "The snail race banner is 1 {1/2} yards. Paint {2/3} of it!" },
    { kind: "banner", whole: 2, a: [1, 3], b: [1, 2], unit: "yard", ask: "A dragon wears a 2 {1/3} yard scarf. Paint {1/2} of it!" },
    { kind: "banner", whole: 1, a: [1, 3], b: [3, 4], unit: "mile", ask: "A lap is {3/4} mile. The snail runs 1 {1/3} laps. How far?" },
    { alt: [{ kind: "banner", whole: 3, a: [1, 2], b: [1, 2], unit: "yard", ask: "The castle banner is 3 {1/2} yards. Paint {1/2} of it!" }, { kind: "banner", whole: 1, a: [3, 4], b: [1, 2], unit: "yard", ask: "The moon banner is 1 {3/4} yards. Paint {1/2} of it!" }, { kind: "banner", whole: 2, a: [2, 3], b: [1, 2], unit: "yard", ask: "The circus banner is 2 {2/3} yards. Paint {1/2} of it!" }] }
  ],
}));
