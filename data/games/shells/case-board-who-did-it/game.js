// Case Board: Who Did It?. Skill RL.1.1-1.
// Answering questions from key details: a small mystery with three suspects and four notes.
// The known slip: answering from what usually happens in stories, not from what these notes say
Sidekick.game(Sidekick.shell({
  shell: "casefile",
  title: "Case Board: Who Did It?",
  emoji: "🗝",
  premise: "A mystery! Read the notes, find who did it, and pin the proof.",
  outro: "The answer is in the notes, not in your head.",
  hint: "Read each note. Does it point to one of the three?",
  tag: "answers_from_memory",
  rounds: [
    { q: "Who ate the pie?", suspects: [{ e: "🐶", n: "Dog" }, { e: "🐱", n: "Cat" }, { e: "🦜", n: "Bird" }], who: 1, notes: ["Muddy paw prints go to the dog bed.", "The kitchen clock is blue.", "The pie was apple.", "There are crumbs on the dog bed."], clues: [1, 4], trap: { who: 2, clues: [1, 4] } },
    { q: "Who took the red hat?", suspects: [{ e: "🦊", n: "Fox" }, { e: "🦉", n: "Owl" }, { e: "🐻", n: "Bear" }], who: 2, notes: ["A feather was left on the hat hook.", "The hat was red.", "Someone flew out the window.", "It was a cold day."], clues: [1, 3], trap: { who: 1, clues: [1, 3] } },
    { q: "Who broke the vase?", suspects: [{ e: "🐱", n: "Gray cat" }, { e: "🐶", n: "Brown dog" }, { e: "🐦", n: "Blue bird" }], who: 1, notes: ["Scratch marks run up the curtain.", "The vase had tulips in it.", "Gray fur is stuck on the shelf.", "The rug is green."], clues: [1, 3], trap: { who: 2, clues: [1, 3] } },
    { q: "Who left the gate open?", suspects: [{ e: "🐷", n: "Pig" }, { e: "🦆", n: "Duck" }, { e: "🐰", n: "Rabbit" }], who: 2, notes: ["Webbed footprints go from the gate to the pond.", "The gate is painted white.", "A wet feather lies by the latch.", "The farmer woke up late."], clues: [1, 3], trap: { who: 1, clues: [1, 3] } },
    { alt: [{ q: "Who ate the carrots?", suspects: [{ e: "🐰", n: "Rabbit" }, { e: "🐷", n: "Pig" }, { e: "🐸", n: "Frog" }], who: 1, notes: ["Long ears were seen over the fence.", "The carrots were orange.", "Tiny teeth marks are on a carrot top.", "The sky was clear."], clues: [1, 3], trap: { who: 2, clues: [1, 3] } }, { q: "Who splashed the paint?", suspects: [{ e: "🐶", n: "Dog" }, { e: "🐱", n: "Cat" }, { e: "🐢", n: "Turtle" }], who: 1, notes: ["Blue paw prints go down the hall.", "The paint can was new.", "Gran saw a wagging tail knock the brush over.", "The hall is long."], clues: [1, 3], trap: { who: 2, clues: [1, 3] } }, { q: "Who hid the ball?", suspects: [{ e: "🦊", n: "Fox" }, { e: "🐻", n: "Bear" }, { e: "🐿", n: "Squirrel" }], who: 3, notes: ["The ball was found up in a tree hole.", "The ball is yellow.", "Acorn shells were next to it.", "The grass was wet."], clues: [1, 3], trap: { who: 1, clues: [1, 3] } }] },
  ],
}));
