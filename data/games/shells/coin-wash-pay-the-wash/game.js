// Coin Wash: Pay for the Wash. Skill 2.MD.C.8-1. Know what pennies, nickels, dimes, quarters and dollar bills are worth.
// The known slip: a bigger coin is worth more, so a nickel beats a dime.
Sidekick.game(Sidekick.shell({
  shell: "coinwash",
  title: "Coin Wash: Pay for the Wash",
  emoji: "🚙",
  sky: "dusk",
  premise: "Muddy cars are lined up. Pay the exact price with the exact number of coins!",
  outro: "Penny 1¢, nickel 5¢, dime 10¢, quarter 25¢, and a dollar is 100¢.",
  hint: "Say what each coin is worth. Then add them up.",
  tag: "bigger_coin_is_worth_more",
  rounds: [
    { kind: "pay", price: 10, slots: 1, purse: ["p", "n", "d", "q"], ans: ["d"], trap: ["n"], car: "🚙", ask: "This jeep drove in a puddle. Wash it for 10¢ with just 1 coin!", why: "A nickel is wide, but only 5¢. A tiny dime is 10¢." },
    { kind: "pay", price: 30, slots: 2, purse: ["p", "n", "d", "q"], ans: ["q", "n"], trap: ["q", "d"], car: "🚜", ask: "This tractor hugged a pig. Wash it for 30¢ with 2 coins!", why: "A quarter and a dime is 35¢. A nickel is just 5¢." },
    { kind: "pay", price: 100, slots: 4, purse: ["n", "d", "q"], ans: ["q", "q", "q", "q"], trap: ["d", "d", "d", "d"], car: "🚌", ask: "The school bus had a mud fight! Pay $1 with exactly 4 coins!", win: "25 + 25 + 25 + 25 = 100 cents. That is one dollar!", why: "Four dimes is only 40¢. A dollar is 100¢." },
    { kind: "pay", price: 110, slots: 2, purse: ["p", "n", "d", "q", "b"], ans: ["b", "d"], trap: ["b", "n"], car: "🚚", ask: "This truck moved a mud pie. Pay $1 and 10¢ with 2 pieces of money!", why: "That is $1 and 5¢. The tiny dime is the 10¢ coin." },
    { alt: [
      { kind: "pay", price: 45, slots: 3, purse: ["p", "n", "d", "q", "b"], ans: ["q", "d", "d"], trap: ["q", "n", "n"], car: "🚕", ask: "This taxi drove a wet dog home. Pay 45¢ with exactly 3 coins!" },
      { kind: "pay", price: 115, slots: 3, purse: ["p", "n", "d", "q", "b"], ans: ["b", "d", "n"], trap: ["b", "n", "n"], car: "🚒", ask: "The fire truck saved a pig! Pay $1 and 15¢ with 3 pieces of money!" },
      { kind: "pay", price: 40, slots: 3, purse: ["p", "n", "d", "q", "b"], ans: ["q", "d", "n"], trap: ["q", "n", "n"], car: "🛻", ask: "This truck took a frog to the swamp. Pay 40¢ with exactly 3 coins!" }
    ] }
  ],
}));
