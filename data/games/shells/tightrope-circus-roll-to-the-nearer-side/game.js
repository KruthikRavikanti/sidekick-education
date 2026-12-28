// Tightrope Circus: Roll to the Nearer Side. Skill 3.NBT.A.1-3. Show rounding on a number line. The known slip: 43 drawn in the middle or past it.
Sidekick.game(Sidekick.shell({
  shell: "tightrope",
  title: "Tightrope Circus: Roll to the Nearer Side",
  emoji: "🛞",
  premise: "The rope is a hill. Which side will Ella roll down to? Put the pillow there!",
  outro: "A number rounds to the nearer side. In the middle, it goes up.",
  hint: "Count the steps to both sides. Fewer steps means nearer.",
  tag: "puts_the_number_unevenly_on_the_line",
  tent: "#1f4a5c",
  rounds: [
    { round: 43 },
    { round: 67 },
    { round: 286, find: true, teach: 1, hint: "Which two tens is 286 between? 280 and 290." },
    { round: 650, by: 100, hint: "650 is on the very top. From there she tips up." },
    { alt: [{ round: 374, find: true }, { round: 128, find: true }, { round: 85, find: true }] }
  ],
}));
