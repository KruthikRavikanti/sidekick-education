// Projection Map: Run the Cues. Skill 8.G.A.4-2. A sequence takes one figure to another. When the size changes, one of the steps has to be a dilation.
// The known slip: leaving the dilation out.
Sidekick.game(Sidekick.shell({
  shell: "projection",
  title: "Projection Map: Run the Cues",
  emoji: "📽️",
  premise: "Write the cue list: zoom, slide, turn, flip. Then run the show and see if the light lands on the paint.",
  outro: "If the size changed, your sequence needs a dilation.",
  hints: ["Is the paint a different size? Start with a zoom.", "After the zoom, count how far it still has to slide."],
  tag: "leaves_out_the_dilation",
  rounds: [
    { kind: "cues", pts: [[0, 0], [2, 0], [2, 3], [0, 3]], cues: [["zoom", 3], ["slide", 5, 0]], range: [0, 16, 0, 10], trap: [["slide", 5, 0]], ask: "The band starts in one minute! Write the cues that put the light on the paint." },
    { kind: "cues", pts: [[0, 0], [4, 0], [4, 2], [0, 2]], cues: [["zoom", 2.5], ["slide", 3, 3]], range: [0, 15, 0, 9], trap: [["slide", 3, 3]], ask: "The singer wants a bigger screen, up and to the right. Write the cues." },
    { kind: "cues", pts: [[0, 0], [8, 0], [8, 6]], cues: [["zoom", 0.5], ["slide", 9, 2]], range: [0, 15, 0, 9], trap: [["slide", 9, 2]], ask: "Too big! It shines into a bedroom. Write the cues that put it on the paint." },
    { kind: "cues", pts: [[0, 0], [3, 0], [0, 2]], cues: [["turn", 1], ["zoom", 2], ["slide", -2, 1]], range: [-9, 5, 0, 9], trap: [["turn", 1], ["slide", -2, 1]], ask: "The sail should stand up. Write the cues that put the light on the paint." },
    { alt: [{ kind: "cues", pts: [[0, 0], [2, 0], [0, 3]], cues: [["flip", 1], ["zoom", 2], ["slide", -3, 2]], range: [-9, 5, 0, 9], trap: [["flip", 1], ["slide", -3, 2]], ask: "The big finish! Write the cues that put the light on the paint." }, { kind: "cues", pts: [[0, 0], [6, 0], [6, 4], [0, 4]], cues: [["zoom", 1.5], ["slide", 4, 2]], range: [0, 15, 0, 9], trap: [["slide", 4, 2]], ask: "The big finish! Write the cues that put the light on the paint." }, { kind: "cues", pts: [[0, 0], [4, 0], [4, 1]], cues: [["turn", 1], ["zoom", 2], ["slide", 7, 0]], range: [-3, 11, 0, 9], trap: [["turn", 1], ["slide", 7, 0]], ask: "The big finish! Write the cues that put the light on the paint." }] }
  ],
}));
