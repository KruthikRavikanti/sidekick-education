// Toll Troll: The Price with a Point. Skill 4.NF.C.6-1. Tenths and hundredths as decimals.
// The known slip: the top and the bottom number become the digits, so 3/10 is written 3.10. That is 3 whole gold coins and a silver.
Sidekick.game(Sidekick.shell({
  shell: "tolltroll",
  title: "Toll Troll: The Price with a Point",
  emoji: "🪙",
  premise: "Spin three stone wheels to write the toll. The coins you write really drop on the cart, so mind the bridge!",
  outro: "Before the point are whole gold coins. {3/10} is 0.3 and {7/100} is 0.07.",
  hint: "Is the toll more or less than one gold coin? Silver is {1/10}, copper is {1/100}.",
  tag: "top_and_bottom_as_digits",
  rounds: [
    { kind: "tag", num: 3, den: 10, trap: [3, 1, 0], who: "🐷" },
    { kind: "tag", num: 7, den: 100, trap: [7, 1, 0], who: "🐸" },
    { kind: "tag", num: 14, den: 100, trap: [14, 1, 0], who: "🐐" },
    { kind: "tag", num: 20, den: 100, trap: [20, 1, 0], who: "🦆" },
    { alt: [
      { kind: "tag", num: 17, den: 100, trap: [17, 1, 0], who: "🐢" },
      { kind: "tag", num: 13, den: 100, trap: [13, 1, 0], who: "🐢" },
      { kind: "tag", num: 18, den: 100, trap: [18, 1, 0], who: "🐢" }
    ] }
  ],
  spares: [
    { kind: "tag", num: 6, den: 10, trap: [6, 1, 0], who: "🐑" },
    { kind: "tag", num: 4, den: 100, trap: [4, 1, 0], who: "🐰" },
    { kind: "tag", num: 12, den: 100, trap: [12, 1, 0], who: "🐭" },
    { kind: "tag", num: 8, den: 10, trap: [8, 1, 0], who: "🐻" }
  ]
}));
