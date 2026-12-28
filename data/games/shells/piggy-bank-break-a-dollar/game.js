// Piggy Bank: Break a Dollar. Skill 2.MD.C.8-3.
// Money problems with dollars and cents: feed a hungry cash register the exact price in dollars, dimes and pennies, then roll what is left.
// Paying with what is there and getting stuck when a pile is empty ($5.02 for a $2.37 toy) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "bank",
  title: "Piggy Bank: Break a Dollar",
  emoji: "💵",
  money: "dollars",
  premise: "Bigger toys, bigger prices! Your piggy bank has dollars now. Ka-Ching still eats exact prices only.",
  outro: "A dollar is ten dimes and a dime is ten pennies. When a pile is empty, break the next bigger one.",
  hint: "Start with the pennies. Not enough? Break a dime. No dimes? Break a dollar first.",
  tag: "pays_without_breaking",
  rounds: [
    { have: 230, price: 70 },
    { have: 310, price: 140 },
    { have: 502, price: 237, hint: "There are no dimes to break. A dollar is ten dimes. Break a dollar, then break one of its dimes." },
    { have: 300, price: 145, left: true, hint: "Only dollars. Break a dollar to get dimes, then break a dime to get pennies." },
    { alt: [{ have: 605, price: 248, left: true }, { have: 401, price: 163, left: true }, { have: 700, price: 326, left: true }, { have: 504, price: 219, left: true }, { have: 302, price: 157, left: true }] },
  ],
}));
