// One Take: Both in the Frame. Skill 8.EE.C.8-1. The solution of two rules is one point: an x and a y that work in both.
// The known slip: giving only the x-value.
Sidekick.game(Sidekick.shell({
  shell: "onetake",
  title: "One Take: Both in the Frame",
  emoji: "🎬",
  premise: "Two window lifts pass on a hotel wall in the rain. You get one take to film the hand-over.",
  outro: "A solution is a pair. It says when and where both rules are true.",
  hint: "Find where the two lines cross. Read down for the second and across for the floor.",
  tag: "only_the_x_value",
  rounds: [
    { shot: [[2, 1], [-1, 7]] },
    { shot: [[3, 0], [1, 4]], ask: "Olive is late, but fast. When do they meet, and on which floor?" },
    { shot: [[1, 1], [-2, 10]], ask: "No lines in this script. When do they meet, and on which floor?" },
    { shot: [[1.5, 1], [0, 7]], ask: "Basil will not move. When does Olive reach him, and where?", why: "Basil waits on floor 7 the whole time. Olive must get there: when, and where." },
    { alt: [
      { shot: [[1, 1], [-1, 9]], ask: "The final scene. No second take. When do they meet, and where?" },
      { shot: [[2, 2], [-1, 8]], ask: "The final scene. No second take. When do they meet, and where?" },
      { shot: [[1, 3], [-2, 9]], ask: "The final scene. No second take. When do they meet, and where?" }
    ] }
  ]
}));
