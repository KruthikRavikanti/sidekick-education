// Popcorn Boxes: Tens and No Ones. Skill 1.NBT.B.2-3. 10, 20, up to 90 are groups of tens with 0 ones.
// The known slip: seeing the 5 in 50 as five ones.
Sidekick.game(Sidekick.shell({
  shell: "popcornbox",
  title: "Popcorn Boxes: Tens and No Ones",
  emoji: "📦",
  sky: "plum",
  premise: "Here comes the popcorn! Set out the boxes before it pours, or it will flood.",
  outro: "50 is 5 tens and 0 ones. The first digit tells how many tens.",
  hint: "A box holds ten. How many tens are in the number?",
  tag: "thinks_fifty_is_five_ones",
  rounds: [
    { kind: "pour", n: 30, trap: [0, 3] },
    { kind: "pour", n: 50, trap: [0, 5] },
    { kind: "pour", n: 80, trap: [0, 8], words: "80 pieces are coming! How many tens? How many ones?" },
    { kind: "pour", n: 20, trap: [2, 2], words: "20 pieces are coming! How many tens? How many ones?" },
    { alt: [
      { kind: "pour", n: 70, trap: [0, 7] },
      { kind: "pour", n: 90, trap: [0, 9] },
      { kind: "pour", n: 60, trap: [0, 6] }
    ] }
  ],
}));
