// Drop Day: Stack the Deals. Skill 7.RP.A.3-2. Every new percent starts from the newest price.
// The known slip: taking the second percent of the old price, or adding the two percents.
Sidekick.game(Sidekick.shell({
  shell: "pricecut",
  title: "Drop Day: Stack the Deals",
  emoji: "🎟",
  premise: "Two deals on one pair. Grandma says half off twice means free. Is she right?",
  outro: "Each percent is a slice of the price you have NOW.",
  hint: "After the first deal, what is 100% now?",
  tag: "adds_the_percents",
  rounds: [
    { deal: 50, then: [-20, -10], trap: 35, win: "$50 became $40, then $36. The second 10% was only $4." },
    { deal: 80, then: [-25, 10], trap: 68, ask: "$80 pair. 25% off, then 10% tax. What do you pay?", win: "25% off makes $60. The tax is 10% of $60, so $66.", why: "The tax is on what you pay now, $60, not on the old $80." },
    { deal: 60, then: [-50, -50], trap: 0, ask: "$60 pair. 50% off, then another 50% off. Grandma says free!", win: "Half of $60 is $30. Half of $30 is $15. Sorry, Grandma.", why: "Not free! The second half off is half of what is left." },
    { deal: 100, then: [20, -20], trap: 100, ask: "A $100 pair goes up 20%, then 20% off. What do you pay?", win: "Up to $120, then 20% of $120 is $24. You pay $96.", why: "20% of $120 is more than 20% of $100. It does not go back." },
    { alt: [{ deal: 200, then: [-10, -20], trap: 140 }, { deal: 120, then: [-25, 10], trap: 102, ask: "$120 pair. 25% off, then 10% tax. What do you pay?" }, { deal: 100, then: [10, 10], trap: 120, ask: "A $100 pair goes up 10%, then 10% again. What is the price?" }] },
  ],
}));
