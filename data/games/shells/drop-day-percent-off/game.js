// Drop Day: Percent Off. Skill 7.RP.A.3-2. A percent off is a slice of the whole price.
// The known slip: taking the percent away as if it were dollars.
Sidekick.game(Sidekick.shell({
  shell: "pricecut",
  title: "Drop Day: Percent Off",
  emoji: "👟",
  premise: "It's release day at the sneaker shop. Set every price right before the line gets in.",
  outro: "A percent is a slice of the whole price. Find 10% first, then build the rest.",
  hint: "Split the bar into ten equal parts. Each part is 10%.",
  tag: "percent_as_dollars",
  rounds: [
    { price: 80, off: 20, trap: 60 },
    { price: 40, add: 15, trap: 55, item: "🍕", ask: "Pizza for the crew is $40. Add a 15% tip. What do you pay?" },
    { price: 50, add: 10, trap: 60 },
    { price: 120, off: 25, trap: 95 },
    { alt: [{ price: 40, off: 15, trap: 25 }, { price: 60, off: 35, trap: 25 }, { price: 80, add: 5, trap: 85, item: "🏦", ask: "The shop puts $80 in the bank. It earns 5% interest. How much now?" }] }
  ],
}));
