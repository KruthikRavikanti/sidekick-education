// Back in Place: Turn and Flip. Skill 8.G.A.2-1.
// Congruence by a sequence of rigid motions: the toy has to be turned, flipped and slid until it sits exactly on its outline, and the child chooses the motions.
// The known slip: turning when the outline is a mirror picture and needs a flip (or the other way round)
Sidekick.game(Sidekick.shell({
  shell: "toys",
  title: "Back in Place: Turn and Flip",
  emoji: "🧸",
  premise: "The toy is the right shape, but it is facing another way. Turn it, flip it, slide it home!",
  outro: "A turn spins it. A flip makes its mirror picture. Size and shape never change.",
  hint: "Look at the head and the foot of the outline. Does it need a spin, or a mirror picture?",
  tag: "turns_when_it_needs_a_flip",
  rounds: [
    { shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [1, 1], moves: ["T"], trap: ["F"] },
    { shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [3, 1], moves: ["F"], trap: ["T", "T"] },
    { shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [0, 2], moves: ["T", "R4"], trap: ["R4"] },
    { shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [5, 0], moves: ["F", "L3", "D2"], trap: ["T", "T", "L3", "D2"] },
    { alt: [{ shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [1, 3], moves: ["F", "T", "R3"], trap: ["T", "R3"] }, { shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [4, 0], moves: ["T", "T", "L2", "D3"], trap: ["F", "L2", "D3"] }, { shape: [[0, 0], [1, 0], [1, 1], [2, 1]], at: [0, 0], moves: ["F", "R5", "D1"], trap: ["R5", "D1"] }, { shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [6, 2], moves: ["T", "L4", "F"], trap: ["T", "L4"] }] }
  ],
}));
