// Pixel Pets: Tenths in Pixels. Skill 4.NF.C.5-1. 3/10 and 30/100 are the same amount of light.
// The known slip: seeing 3/10 as 3 hundredths.
Sidekick.game(Sidekick.shell({
  shell: "pixelpets",
  title: "Pixel Pets: Tenths in Pixels",
  emoji: "👾",
  premise: "Light the screen to wake a pixel pet. Every pet is made of the pixels you light!",
  outro: "One tenth is 10 hundredths, so 3 tenths is 30 hundredths.",
  hint: "Look at the bars on the card. Each bar is 10 pixels tall.",
  tag: "tenths_and_hundredths_differ",
  rounds: [
    { tenths: 3 },
    { tenths: 7 },
    { hund: 40, hint: "10 pixels stand in every bar. How many bars hold 40?" },
    { tenths: 1, hint: "One tenth is one whole bar. Fill it to the bottom." },
    { alt: [{ tenths: 6 }, { tenths: 9 }, { tenths: 8 }] },
  ],
}));
