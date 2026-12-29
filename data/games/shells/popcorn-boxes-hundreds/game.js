// Popcorn Boxes: Crates of 100. Skill 2.NBT.A.1-2. 100, 200, up to 900 are hundreds with no tens and no ones.
// The known slip: writing 6 or 60 for 6 hundreds.
Sidekick.game(Sidekick.shell({
  shell: "popcornbox",
  title: "Popcorn Boxes: Crates of 100",
  emoji: "🛷",
  sky: "aurora",
  premise: "Ten boxes fill a crate. Load the sled for the next town with nothing loose!",
  outro: "300 is 3 hundreds, 0 tens and 0 ones. Whole crates, nothing left over.",
  hint: "One crate is 100. How many hundreds are in the number?",
  tag: "hundreds_written_as_tens_or_ones",
  rounds: [
    { kind: "load", n: 300, trap: [0, 3, 0] },
    { kind: "reel", n: 600, trap: 60 },
    { kind: "load", n: 500, trap: [0, 0, 5], words: "Load 500. How many hundreds, tens and ones?" },
    { kind: "reel", n: 900, trap: 9, words: "The sled holds 9 hundreds. What number is that?" },
    { alt: [
      { kind: "reel", n: 700, trap: 70, words: "The sled holds 7 hundreds. What number is that?" },
      { kind: "load", n: 800, trap: [0, 8, 0], words: "Load 800. How many hundreds, tens and ones?" },
      { kind: "reel", n: 400, trap: 40, words: "The sled holds 4 hundreds. What number is that?" }
    ] }
  ],
}));
