// Goat Climb: Hop Back Down. Skill 1.OA.C.5-2. Count back to subtract small numbers.
// The known slip: counting the starting number as the first step back.
Sidekick.game(Sidekick.shell({
  shell: "goatclimb",
  title: "Goat Climb: Hop Back Down",
  emoji: "🏡",
  sky: "snow",
  premise: "The goat is up high and wants to go home. Count each hop on the way down!",
  outro: "To take away a little, count back: 12... 11, 10, 9.",
  hint: "The first hop lands on the number before.",
  tag: "counts_the_start_when_counting_back",
  rounds: [
    { kind: "back", a: 12, b: 3, trap: 10 },
    { kind: "back", a: 11, b: 2, trap: 10 },
    { kind: "back", a: 10, b: 3, trap: 8 },
    { kind: "back", a: 9, b: 1, ask: "9 − 1. Hop down 1 ledge!", trap: 7, why: "That was 2 hops. 9 − 1 is just 1 hop, to 8." },
    { alt: [
      { kind: "back", a: 13, b: 3, trap: 11 },
      { kind: "back", a: 11, b: 4, trap: 8 },
      { kind: "back", a: 12, b: 4, trap: 9 }
    ] }
  ],
}));
