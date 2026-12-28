// Pixel Pets: A Bit of a Bit. Skill 5.NBT.B.7-4. 0.2 of 0.3 is 6 pixels, because a tenth of a tenth is a hundredth.
// The known slip: cannot say why the point goes there, so 0.2 x 0.3 is called 0.6.
Sidekick.game(Sidekick.shell({
  shell: "pixelpets", sky: "candy",
  title: "Pixel Pets: A Bit of a Bit",
  emoji: "👾",
  premise: "Take a bit of a bit of the screen. Color it with pixels or bars to see how much it is!",
  outro: "A tenth of a tenth is a hundredth. So tenths times tenths makes hundredths.",
  hint: "Try a pixel in the light. Does it fit better than a bar?",
  tag: "cannot_say_why_hundredths",
  rounds: [
    { of: [2, 3], trap: 60 },
    { of: [5, 5], trap: 50, ask: "0.5 × 0.5: is it more or less than 0.5? Color it!", win: "0.25 is less than 0.5. Half of a half is smaller!", hint: "Half of 5 bars. How many pixels is that?" },
    { of: [1, 4], trap: 40 },
    { of: [10, 6], trap: 6, hint: "Take all of the 6 bars. Now do bars fit?" },
    { alt: [{ of: [4, 2], trap: 80 }, { of: [3, 3], trap: 90 }, { of: [2, 4], trap: 80 }] },
  ],
}));
