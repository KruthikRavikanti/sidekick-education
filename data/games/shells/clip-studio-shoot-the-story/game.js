// Clip Studio: Shoot the Story. Skill 6.NS.A.1-3. Sharing into equal servings is dividing.
// The known slip: multiplying instead of dividing.
Sidekick.game(Sidekick.shell({
  shell: "clipstudio",
  title: "Clip Studio: Shoot the Story",
  emoji: "🍲",
  premise: "Every story problem is a scene. Shoot it one serving at a time and count what you used.",
  outro: "If you have an amount and the size of one part, divide to count the parts.",
  hint: "What do you have in all? How big is one part? Count how many fit.",
  tag: "multiplies_the_story",
  rounds: [
    { story: "soup", have: [6, 1], each: [3, 4], fine: 2, trap: [9, 2], ask: "6 cups of soup. One bowl holds {3/4} cup. How many bowls?", win: "6 ÷ {3/4} = 8 bowls. The pot is empty.", why: "4{1/2} is 6 times {3/4}. You need how many {3/4}s are IN 6." },
    { story: "trail", have: [2, 3], each: [1, 6], trap: [1, 1], ask: "A {2/3}-mile trail is split into {1/6}-mile parts. How many parts?", win: "{2/3} ÷ {1/6} = 4 parts.", why: "The parts are small, so more than one fits. Keep going to the finish." },
    { story: "wall", have: [5, 6], each: [1, 3], trap: [2, 1], ask: "{5/6} of a wall to paint. One can covers {1/3}. How many cans?", win: "{5/6} ÷ {1/3} = 2{1/2} cans.", why: "Two cans leave a strip bare. Half a can more covers it." },
    { story: "soup", have: [1, 2], each: [3, 4], names: ["batch", "batches", "cup"], trap: [1, 1], ask: "You have {1/2} cup of sauce. A batch needs {3/4}. How many batches?", win: "{1/2} ÷ {3/4} = {2/3} of a batch.", why: "There is not enough for a whole batch. How much of one?" },
    { alt: [
      { story: "soup", have: [4, 1], each: [2, 3], fine: 3, trap: [8, 3], ask: "4 cups of soup. One bowl holds {2/3} cup. How many bowls?" },
      { story: "trail", have: [3, 1], each: [3, 4], fine: 4, trap: [9, 4], ask: "A 3-mile trail is split into {3/4}-mile parts. How many parts?" },
      { story: "wall", have: [7, 8], each: [1, 4], trap: [3, 1], ask: "{7/8} of a wall to paint. One can covers {1/4}. How many cans?" },
    ] },
  ],
}));
