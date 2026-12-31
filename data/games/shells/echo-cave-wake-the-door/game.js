// Echo Cave: Wake the Door. Skill 4.OA.A.2-1. "4 times as many" is 4 whole groups. The tool the child picks is the math.
// The known slip: adding for "times as many" (6 bats, 4 times as many: 10).
Sidekick.game(Sidekick.shell({
  shell: "echocave",
  title: "Echo Cave: Wake the Door",
  emoji: "🦇",
  premise: "A grumpy stone door opens only for the right number of voices. Read, pick a tool, call the bats!",
  outro: "Times as many means whole groups, again and again.",
  hint: "Does a whole group come each time, or just one bat?",
  tag: "wrong_math_for_the_story",
  rounds: [
    { bats: 5, times: 3, ask: "Luna has 5 bats. Bruno has 3 times as many. Call his bats!" },
    { bats: 5, more: 3, ask: "Luna has 5 bats. Bruno has 3 more. Call his bats!" },
    { bats: 8, times: 4, ask: "Luna has 8 bats. For each one of them, Bruno has 4. Call his bats!" },
    { bats: 8, less: 4, ask: "Luna has 8 bats. That is 4 more than Bruno has. Call his bats!" },
    { alt: [
      { bats: 8, times: 7, ask: "Luna has 8 bats. Bruno has 7 times as many. Call his bats!" },
      { bats: 7, times: 5, ask: "Bruno has 5 times as many bats as Luna. She has 7. Call his bats!" },
      { bats: 12, times: 4, ask: "Luna has 12 bats. Bruno's group is 4 times as big. Call his bats!" }
    ] }
  ],
  spares: [
    { bats: 4, times: 5, ask: "Luna has 4 bats. Bruno has 5 times as many. Call his bats!" },
    { bats: 6, times: 3, ask: "Bruno has 3 times as many bats as Luna. She has 6. Call his bats!" },
    { bats: 6, more: 5, ask: "Luna has 6 bats. Bruno has 5 more. Call his bats!" },
    { bats: 7, more: 2, ask: "Luna and Bruno have 7 bats each. Then 2 times, one bat joins Bruno." },
    { bats: 9, less: 3, ask: "Luna has 9 bats. That is 3 more than Bruno has. Call his bats!" },
    { bats: 10, less: 5, ask: "Luna has 10 bats, 5 more than Bruno. Call his bats!" }
  ],
}));
