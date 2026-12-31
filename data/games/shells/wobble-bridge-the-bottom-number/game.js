// Wobble Bridge: The Bottom Number. Skill 3.NF.A.2-2. Mark a/b by counting a lengths of 1/b from 0.
// The mistake: cutting the line by the top number, 3 parts for 3/4.
Sidekick.game(Sidekick.shell({
  shell: "wobblebridge",
  sky: "night",
  title: "Wobble Bridge: The Bottom Number",
  emoji: "🏮",
  premise: "It is dark under the bridge. Somebody wants to read in bed. Hang the lamp at the right place!",
  outro: "The bottom number says how many spaces. The top number says how far to go.",
  hint: "Bottom number: how many spaces. Top number: how many you walk.",
  tag: "cuts_by_the_top_number",
  rounds: [
    { lamp: [3, 4], who: "🐸" },
    { lamp: [2, 3], who: "🦆" },
    { lamp: [5, 6], start: 5, hung: 5, who: "🦦", hint: "Count the spaces. Are there 6?" },
    { lamp: [3, 8], who: "🐢" },
    { alt: [{ lamp: [5, 8], who: "🦉" }, { lamp: [4, 6], start: 6, hung: 4, who: "🦉", tag: "counts_zero_as_one", hint: "Count the spaces. Then count how many the lamp has walked." }, { lamp: [4, 5], who: "🦉" }] }
  ],
  spares: [
    { lamp: [3, 4], start: 3, hung: 3, who: "🐻", hint: "Count the spaces. Are there 4?" },
    { lamp: [2, 5], start: 5, hung: 2, who: "🐿️", tag: "counts_zero_as_one", hint: "Count the spaces. Then count how many the lamp has walked." },
    { lamp: [2, 5], who: "🦫" },
    { lamp: [2, 6], who: "🦔" },
    { lamp: [4, 8], start: 4, who: "🐭" },
    { lamp: [3, 5], start: 3, who: "🦊" },
    { lamp: [7, 8], who: "🐰" }
  ],
}));
