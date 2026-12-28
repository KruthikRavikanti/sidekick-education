// City Driver: Across, Then Up. Skill 5.G.A.2-1.
// Graphing points in the first quadrant: a finger steers the taxi through a town laid out on a grid. Blue blocks go across, pink blocks go up.
// Swapping the two numbers, so (3, 5) lands where (5, 3) should be, is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "drive",
  title: "City Driver: Across, Then Up",
  emoji: "🚕",
  premise: "You drive the town taxi. Each passenger names a corner by its two numbers. Get them home.",
  outro: "Start at (0, 0). The first number is how far across. The second is how far up.",
  hint: "The first number is across. The second number is up.",
  tag: "reverses_x_and_y",
  rounds: [
    { goal: [3, 1], why: "That corner is (1, 3). Go 3 across first, then 1 up.", win: "Home! (3, 1) is 3 across and 1 up." },
    { goal: [2, 4], why: "That corner is (4, 2). Go 2 across first, then 4 up.", win: "Home! (2, 4) is 2 across and 4 up." },
    { goal: [5, 2], why: "That corner is (2, 5). Go 5 across first, then 2 up.", win: "Home! (5, 2) is 5 across and 2 up." },
    { goal: [1, 5], start: [3, 3], ask: "We are at (3, 3). Take me to (1, 5), please!", why: "That corner is (5, 1). The first number is across.", win: "Home! (1, 5) is 1 across and 5 up." },
    { alt: [{ goal: [4, 1] }, { goal: [2, 5] }, { goal: [5, 3] }, { goal: [0, 4] }] },
  ],
}));
