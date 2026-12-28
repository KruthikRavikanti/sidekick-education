// Bo and Flo: Light the Sign. Skill K.OA.A.3-3. A split is written down as a drawing or a number sentence, with the whole AND both parts.
// The known slip: parts that do not make the whole (8 = 8 + 3), or no whole at all.
Sidekick.game(Sidekick.shell({
  shell: "boandflo",
  title: "Bo and Flo: Light the Sign",
  emoji: "🦭",
  sky: "night",
  premise: "The big sign tells the seals what to do. Turn the numbers and switch on the lights!",
  outro: "A number sentence shows the whole and both parts.",
  hint: "Count the balls. The two parts must use them all.",
  tag: "parts_without_whole",
  rounds: [
    { sign: 5, trap: [5, 2], teach: 2 },
    { draw: [3, 4], trap: [7, 4], teach: 1, hint: "Peek at the seals. Print one dot for each ball." },
    { watch: [4, 2], trap: [-1, 4, 2], teach: 1, hint: "The first number tells how many balls in all." },
    { sign: 8, trap: [8, 3] },
    { alt: [{ sign: 10, trap: [10, 4] }, { watch: [5, 4], trap: [5, 5, 4] }, { watch: [7, 0], trap: [-1, 7, 0] }] },
  ],
}));
