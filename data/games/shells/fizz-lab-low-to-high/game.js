// Fizz Lab: Low to High. Skill 3.NF.A.3-4. With the same top, fewer cuts make bigger parts. With the same bottom, more parts are more.
// The known slip: thinking 1/8 is more than 1/4 because 8 is more than 4.
Sidekick.game(Sidekick.shell({
  shell: "fizzlab",
  air: "aqua",
  title: "Fizz Lab: Low to High",
  emoji: "🦆",
  premise: "The tubes are wrapped. Line them up from low to high, then unwrap!",
  outro: "Same top: a bigger bottom number means smaller parts. Same bottom: more parts, more fizz.",
  hint: "Think of the parts. How big is one part when the tube is cut in 8?",
  tag: "bigger_bottom_is_bigger",
  rounds: [
    { rank: [[1, 4], [1, 8], [1, 2]] },
    { beat: [1, 4], trap: 6, hint: "More cuts make smaller parts. What do fewer cuts do?" },
    { rank: [[5, 8], [1, 8], [3, 8]], trap: [0, 2, 1], hint: "All parts are eighths, so they are the same size. Count the parts." },
    { rank: [[3, 4], [3, 8], [3, 3], [3, 6]], hint: "Each has 3 parts. Which parts are the biggest?" },
    { alt: [{ rank: [[2, 3], [2, 8], [2, 4], [2, 5]] }, { rank: [[1, 3], [1, 2], [1, 10], [1, 6]] }, { rank: [[4, 5], [4, 8], [4, 10], [4, 6]] }] }
  ],
}));
