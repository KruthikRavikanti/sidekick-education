// Monkey Vine: A Third of What? Skill 5.NF.A.2-1. Stories that add or take away fractions, next to stories that ask for a part OF the vine.
// The known slip: mixing up "1/3 meter more" and "1/3 of it" (3/4 and 1/3: 13/12 or 1/4).
Sidekick.game(Sidekick.shell({
  shell: "monkeyvine",
  sky: "dusk",
  title: "Monkey Vine: A Third of What?",
  emoji: "🐍",
  premise: "A third of a meter, or a third of the vine? Two crabs can cut. Pick the right thing to cut!",
  outro: "{1/3} meter is a part of a meter. {1/3} of the vine is a part of the vine. Look what the story says!",
  hint: "Read the words after the fraction. A part of a meter, or a part of the vine?",
  tag: "part_of_or_part_more",
  rounds: [
    { more: [3, 4, 1, 3],
      ask: "The vine is {3/4} meter. Kiki ties on {1/3} meter. How long is it now?" },
    { of: [3, 4, 1, 3],
      ask: "The vine is {3/4} meter. A snake naps on {1/3} of it. How long is he?" },
    { off: [5, 6, 1, 2],
      ask: "The vine is {5/6} meter. Crack! {1/2} meter snaps off. How long is it now?" },
    { of: [5, 6, 1, 2],
      ask: "The vine is {5/6} meter. The snake naps on {1/2} of it. How long is he?" },
    { alt: [
      { more: [2, 3, 3, 4], ask: "The vine is {2/3} meter. It needs {3/4} meter more. How long will it be?" },
      { of: [2, 3, 1, 2], ask: "The vine is {2/3} meter. The snake naps on {1/2} of it. How long is he?" },
      { off: [4, 5, 1, 2], ask: "The vine is {4/5} meter. {1/2} meter falls into the river. How long is it now?" }
    ] }
  ],
  spares: [
    { more: [1, 2, 2, 5], ask: "The vine is {1/2} meter. Bo ties on {2/5} meter. How long is it now?" },
    { more: [3, 5, 1, 2], ask: "The vine is {3/5} meter. Kiki ties on {1/2} meter. How long is it now?" },
    { of: [4, 5, 1, 2], ask: "The vine is {4/5} meter. The snake naps on {1/2} of it. How long is he?" },
    { of: [3, 4, 2, 3], ask: "The vine is {3/4} meter. The snake naps on {2/3} of it. How long is he?" },
    { off: [2, 3, 1, 4], ask: "The vine is {2/3} meter. Crack! {1/4} meter snaps off. How long is it now?" },
    { off: [9, 10, 2, 5], ask: "The vine is {9/10} meter. A storm takes {2/5} meter. How long is it now?" }
  ],
}));
