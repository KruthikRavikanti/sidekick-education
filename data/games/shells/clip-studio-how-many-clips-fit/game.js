// Clip Studio: How Many Fit. Skill 6.NS.A.1-1. a ÷ b asks how many b fit into a.
// The known slip: thinking division always makes the number smaller.
Sidekick.game(Sidekick.shell({
  shell: "clipstudio",
  title: "Clip Studio: How Many Fit",
  emoji: "🎬",
  premise: "There is a hole in the timeline. Fill it with clips, and trim the last one if you have to.",
  outro: "Dividing asks: how many of these fit into that? Small clips mean a big answer.",
  hint: "Cut both into the same small frames. Then compare the frames.",
  tag: "division_always_smaller",
  rounds: [
    { space: [3, 4], clip: [1, 4], trap: [1, 1], ask: "How many {1/4}-second clips fill {3/4} of a second?", win: "Three clips. {3/4} ÷ {1/4} = 3.", why: "One clip fills only {1/4}. Keep laying clips until the space is full." },
    { space: [2, 1], clip: [1, 2], trap: [1, 1], ask: "How many {1/2}-second clips fill 2 seconds? More than 2, or less?", win: "Four clips! 2 ÷ {1/2} = 4. Short clips, more of them.", why: "Dividing can make a bigger number. Short clips fit many times." },
    { space: [3, 4], clip: [1, 2], trap: [1, 1], ask: "How many {1/2}-second clips fill {3/4} of a second?", win: "One clip and half of another. {3/4} ÷ {1/2} = 1{1/2}.", why: "One clip leaves a hole. Half a clip more fills it." },
    { space: [2, 3], clip: [3, 4], trap: [1, 1], ask: "How many {3/4}-second clips fill {2/3} of a second?", win: "8 of the 9 frames fit. {2/3} ÷ {3/4} = {8/9}.", why: "A whole clip is a bit too long. Trim it to the space." },
    { alt: [
      { space: [1, 2], clip: [2, 3], trap: [1, 1], ask: "How many {2/3}-second clips fill {1/2} of a second?" },
      { space: [5, 3], clip: [1, 2], trap: [3, 1], ask: "How many {1/2}-second clips fill 1{2/3} seconds?" },
      { space: [2, 3], clip: [5, 6], trap: [1, 1], ask: "How many {5/6}-second clips fill {2/3} of a second?" },
    ] },
  ],
}));
