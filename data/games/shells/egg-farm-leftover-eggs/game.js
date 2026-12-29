// Egg Farm: Leftover Eggs. Skill 4.OA.A.3-2.
// Interpreting a remainder (13 eggs, 4 in a box), played as filling egg boxes for a truck when the eggs do not come out even.
// Ignoring what the story needs: counting a box that is not full, or leaving eggs with no box, is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "eggs",
  title: "Egg Farm: Leftover Eggs",
  emoji: "🥚",
  premise: "The eggs do not come out even. What do you do with the extras?",
  outro: "Look at the left over eggs. What does the story need?",
  hint: "Pack the full boxes first. Then look: do the left over eggs need a box?",
  tag: "ignores_the_remainder",
  rounds: [
    { pack: [13, 4], trap: 4 },
    { pack: [13, 4], spare: "box", trap: 3 },
    { pack: [17, 5], spare: "box", trap: 3 },
    { pack: [20, 6], trap: 4 },
    { alt: [{ pack: [22, 5], spare: "box", trap: 4 }, { pack: [19, 6], spare: "box", trap: 3 }, { pack: [23, 4], trap: 6 }, { pack: [14, 3], spare: "box", trap: 4 }] },
  ],
}));
