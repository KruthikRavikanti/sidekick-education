// Go Viral: Waves of Sharing. Skill 6.EE.A.1-1. An exponent counts how many times the same number is multiplied.
// The known slip: 3^4 read as 3 x 4.
Sidekick.game(Sidekick.shell({
  shell: "govival",
  title: "Go Viral: Waves of Sharing",
  emoji: "💗",
  premise: "You post something silly. You tell 3 friends, each of them tells 3, and off it goes.",
  outro: "The small number counts the waves. Every wave multiplies.",
  hint: "In every wave, everyone who has the post shares it again.",
  tag: "exponent_as_times",
  rounds: [
    { grow: [2, 3] },
    { grow: [3, 4] },
    { write: [5, 3], trap: [3, 5] },
    { write: [2, 5], trap: [5, 2] },
    { alt: [
      { grow: [4, 3] },
      { grow: [2, 5] },
      { grow: [6, 3] }
    ] }
  ]
}));
