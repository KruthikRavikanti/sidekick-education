// Ferris Wheel: Trains of Ten. Skill 3.NBT.A.3-1. 9 × 80 is 9 × 8 tens, so 72 has to sit on the tens.
// The known slip: 9 × 80 = 72, as if every car held one rider.
Sidekick.game(Sidekick.shell({
  shell: "ferriswheel",
  title: "Ferris Wheel: Trains of Ten",
  emoji: "🚂",
  premise: "Every car holds ten riders! Pull the trains longer, then slide the number to its place.",
  outro: "9 × 8 tens is 72 tens. That is 720.",
  hint: "Every car holds ten. So the number counts tens. Slide it to end at tens.",
  tag: "tens_lost",
  sky: "rose",
  rounds: [
    { tens: [3, 20] },
    { tens: [6, 40] },
    { tens: [9, 80] },
    { tens: [5, 60], hint: "5 × 6 tens is 30 tens. Slide the 30 so it ends at tens." },
    { alt: [{ tens: [7, 80] }, { tens: [8, 90] }, { tens: [4, 70] }] }
  ],
}));
