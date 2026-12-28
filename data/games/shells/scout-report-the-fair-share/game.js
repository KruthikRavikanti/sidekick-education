// Scout Report: The Fair Share. Skill 6.SP.A.3-1. The mean is one number for all the games: the balance point, not the score that came up most.
// The known slip: thinking the mean is the most common value.
Sidekick.game(Sidekick.shell({
  shell: "scoutreport",
  title: "Scout Report: The Fair Share",
  emoji: "📋",
  premise: "The Midnight League needs players. Boil every rookie down to one honest number and sign the team.",
  outro: "The mean is the fair share of all the games. It does not have to be a score that ever happened.",
  hints: ["Which side pulls down? Move the pivot that way.", "The mean is the balance point. The mode is the tallest stack."],
  tag: "mean_as_most_common",
  team: ["MOTH", "SOCKS", "TUESDAY", "ECHO", "GLITCH"],
  rounds: [
    { level: [5, 5, 8, 10, 12], mode: true },
    { level: [3, 3, 3, 9, 12], mode: true, win: "The mean is 6, and nobody ever scored a 6. The mode is 3." },
    { build: 8, never: true, start: [1, 2, 4, 5, 6], hint: "Balls on the left pull left. Send some far to the right." },
    { build: 7, mode: 4, start: [4, 8, 9, 10, 11], hint: "Put two balls on 4 first. Then balance them on the other side." },
    { alt: [{ build: 9, never: true, start: [2, 3, 5, 6, 8] }, { build: 6, mode: 3, start: [3, 7, 8, 9, 10] }, { level: [2, 2, 2, 8, 9, 13], mode: true }] }
  ],
}));
