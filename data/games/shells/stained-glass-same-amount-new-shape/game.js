// Stained Glass: Same Amount, New Shape. Skill 2.G.A.3-4. Equal shares of the same whole can have different shapes.
// The known slip: equal shares must be the same shape.
Sidekick.game(Sidekick.shell({
  shell: "stainedglass",
  title: "Stained Glass: Same Amount, New Shape",
  emoji: "🔷",
  premise: "A piece fell out of the window! Find glass that is just as much, even if it looks different.",
  outro: "Equal shares of the same whole can look different.",
  hint: "Both small windows are the same size. Which glass is a fair share?",
  tag: "equal_shares_need_the_same_shape",
  hall: "sea",
  rounds: [
    { swing: "triRect" },
    { swing: "rectRect", left: false },
    { swing: "squareStrip" },
    { swing: "triSquare", left: false },
    { alt: [{ swing: "rectTri" }, { swing: "rectTri", left: false }, { swing: "triSquare" }] },
  ],
}));
