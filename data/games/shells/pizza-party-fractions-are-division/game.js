// Pizza Party: Fractions Are Division. Skill 5.NF.B.3-1.
// a/b is a divided by b: the question is written as a division with a smaller number first (3 ÷ 5), the child shares 3 pizzas among 5 friends, and the plate shows three fifths.
// The known slip: thinking a fraction and a division have nothing to do with each other
Sidekick.game(Sidekick.shell({
  shell: "pizza",
  title: "Pizza Party: Fractions Are Division",
  emoji: "🍕",
  premise: "Fewer pizzas than friends! Share them anyway and see what each friend gets.",
  outro: "3 ÷ 5 is three fifths. A fraction is a division.",
  hint: "Cut every pizza into one slice for each friend. Then everyone takes a slice from each pizza.",
  tag: "fraction_and_division_unrelated",
  rounds: [
    { share: [2, 3], trap: [3, 1], ask: "2 ÷ 3 = ?  Share 2 pizzas with 3 friends." },
    { share: [3, 5], trap: [5, 1], ask: "3 ÷ 5 = ?  Share 3 pizzas with 5 friends." },
    { share: [2, 5], trap: [5, 1], ask: "2 ÷ 5 = ?  What does one friend get?" },
    { share: [4, 6], trap: [6, 1], ask: "4 ÷ 6 = ?  What does one friend get?" },
    { alt: [{ share: [3, 8], trap: [8, 1], ask: "3 ÷ 8 = ?" }, { share: [4, 5], trap: [5, 1], ask: "4 ÷ 5 = ?" }, { share: [2, 7], trap: [7, 1], ask: "2 ÷ 7 = ?" }, { share: [5, 8], trap: [8, 1], ask: "5 ÷ 8 = ?" }, { share: [3, 7], trap: [7, 1], ask: "3 ÷ 7 = ?" }] }
  ],
}));
