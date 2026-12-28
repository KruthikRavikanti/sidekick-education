// Pixel Pets: Pull the Light. Skill 5.NBT.B.7-2. 0.6 across and 0.4 down lights 24 pixels: 0.24 of the screen.
// The known slip: lining the point up as in adding, so 2.4.
Sidekick.game(Sidekick.shell({
  shell: "pixelpets", sky: "night",
  title: "Pixel Pets: Pull the Light",
  emoji: "👾",
  premise: "Pull a light across and down. The lit pixels are the answer. Then hop the point into place!",
  outro: "Tenths times tenths makes hundredths. Check the point with the picture.",
  hint: "One whole screen is 1. Is your light more or less than one screen?",
  tag: "lines_up_the_point",
  rounds: [
    { across: 0.6, down: 0.4, trap: 1 },
    { across: 0.3, down: 0.2, trap: 1, hint: "Six pixels are six hundredths. That is 0.06." },
    { across: 0.5, down: 0.4, trap: 1, hint: "20 pixels out of 100 are lit. How do you write that?" },
    { across: 1.5, down: 0.5, trap: 1, hint: "Count the lit pixels. Do they fill a whole screen?" },
    { alt: [{ across: 2.5, down: 1.2, trap: 1 }, { across: 1.2, down: 0.8, trap: 1 }, { across: 1.4, down: 1.2, trap: 1 }] },
  ],
}));
