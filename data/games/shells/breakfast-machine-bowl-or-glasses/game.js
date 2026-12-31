// Breakfast Machine: Bowl or Glasses? Skill 5.MD.B.2-2. Read the line plot, pour all together, and share only when the story shares.
// The known slip: finding the total and not sharing it out (1/4, 1/4, 1/2 and 1: 2 cups each).
Sidekick.game(Sidekick.shell({
  shell: "breakfastmachine",
  wall: "peach",
  title: "Breakfast Machine: Bowl or Glasses?",
  emoji: "🥤",
  premise: "Pour every jug into the mixer. Then decide: one big bowl, or a glass for everybody?",
  outro: "Add up all the jugs first. Then share, if the story shares.",
  hint: "First add all the jugs. Then read again: does anybody share it?",
  tag: "forgets_to_share",
  rounds: [
    { jugs: ["1/2", "1/2", "1", "2"], ask: "4 glasses, the same in each. How much goes into one?" },
    { jugs: ["1/2", "1/2", "1", "2"], all: true, ask: "The same 4 jugs, but one big bowl. How much is in it?" },
    { jugs: ["1", "1 1/2", "2"], ask: "3 friends bring these jugs. All get the same. How much is that?" },
    { jugs: ["1/2", "1/2", "3/4", "1 1/4"], all: true, ask: "4 friends mix one bowl of punch. How much punch is it?" },
    { alt: [
      { jugs: ["1/8", "1/8", "1/4", "1/2"], ask: "4 friends bring these jugs. All get the same. How much is that?" },
      { jugs: ["1/2", "3/4", "3/4", "1"], ask: "If all 4 glasses are equally full, how much is in one?" },
      { jugs: ["1/2", "1", "1 1/2", "2"], all: true, ask: "4 jugs for one big bowl. How much smoothie is in it?" }
    ] }
  ],
  spares: [
    { jugs: ["1/4", "1/2", "3/4"], ask: "3 glasses, the same in each. How much goes into one?" },
    { jugs: ["1/4", "1/4", "1/2", "1"], ask: "4 friends bring these jugs. All get the same. How much is that?" },
    { jugs: ["1/2", "1", "1 1/2", "2"], ask: "4 glasses, the same in each. How much goes into one?" },
    { jugs: ["1/4", "1/4", "1/2", "1/2"], all: true, ask: "Muffin tips 4 jugs into one big bowl. How much is in it?" },
    { jugs: ["1/2", "3/4", "1", "1 1/4"], all: true, ask: "4 friends mix one bowl of punch. How much punch is it?" }
  ],
}));
