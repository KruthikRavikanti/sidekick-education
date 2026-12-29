// Clockwork Ballet: Count the Twirls. Skill 3.OA.A.4-2. Find the unknown in 18 ÷ ? = 3 and ? ÷ 4 = 5. The known slip: using a number that is shown, such as a cog of 3 for 3 twirls.
Sidekick.game(Sidekick.shell({
  shell: "clockwork",
  title: "Clockwork Ballet: Count the Twirls",
  emoji: "🎻",
  premise: "The poster says how often each dancer twirls. Find the cog, or the wheel, that does it!",
  outro: "18 ÷ ? = 3 asks: 3 times what is 18?",
  hint: "Think of times: twirls times cog teeth is wheel teeth.",
  tag: "divides_the_two_numbers_shown",
  velvet: "#1f3d4f",
  rounds: [
    { twirl: 18, times: [3], cogs: [3, 5, 6, 9], trap: [3] },
    { wheel: [8, 9, 16, 20], dance: [4], times: [5], trap: 9, hint: "One twirl uses 4 teeth. How many teeth for 5 twirls?" },
    { twirl: 24, times: [4, 3], cogs: [3, 4, 6, 8, 12], trap: [4, 3] },
    { wheel: [10, 18, 21, 24, 28], dance: [7], times: [3], trap: 10, hint: "One twirl uses 7 teeth. How many teeth for 3 twirls?" },
    { alt: [{ twirl: 36, times: [4, 3], cogs: [3, 4, 6, 9, 12], trap: [4, 3] }, { twirl: 40, times: [5, 4], cogs: [4, 5, 8, 10, 20], trap: [5, 4] }, { twirl: 30, times: [3, 5], cogs: [3, 5, 6, 10, 15], trap: [3, 5] }] }
  ],
}));
