// Feelings HQ: How They Take It. Skill RL.2.3-1.
// How characters respond to events: one line tells what happened and the others show what the character did about it.
// The known slip: tapping the line that tells what happened in place of the lines that show the response
Sidekick.game(Sidekick.shell({
  shell: "feelings",
  title: "Feelings HQ: How They Take It",
  emoji: "🤖",
  premise: "Something happens. How does the character take it? Make the face and paint the clues!",
  outro: "What a character does after something happens shows how they feel.",
  hint: "One line tells what happened. The others show what the character did about it.",
  tag: "tells_what_happened",
  rounds: [
    { who: "👧", name: "Ava", parts: ["The lights went out.", "Ava grabbed her brother's hand.", "She kept very still."], feel: "scared", clues: [2, 3], acts: [["💡", "a lamp"], "hold", "still"], trap: { feel: "scared", clues: [1] }, tell: ["The lights went out. What did Ava do? She grabbed a hand.", "And she kept as still as a mouse.", "Holding on and keeping still: Ava is scared."] },
    { who: "👦", name: "Leo", parts: ["It rained on the day of the picnic.", "Leo slammed the door.", "He threw his hat on the floor."], feel: "mad", clues: [2, 3], acts: [["🌧", "the rain"], "slam", "throw"], trap: { feel: "mad", clues: [1] }, tell: ["Rain came. What did Leo do? He slammed the door.", "He threw his hat too. Poor hat!", "Slamming and throwing: Leo is mad."] },
    { who: "👧", name: "Zoe", parts: ["Zoe won the spelling bee.", "She ran to hug her mom.", "She could not stop smiling."], feel: "happy", clues: [2, 3], acts: [["🏆", "a cup"], "hug", "grin"], trap: { feel: "happy", clues: [1] }, tell: ["She won. What did Zoe do? She ran for a hug.", "And she could not stop smiling.", "Hugs and smiles: Zoe is happy."] },
    { who: "👦", name: "Tom", parts: ["Tom's best friend moved away.", "Tom sat alone at lunch.", "He did not touch his food.", "He stared at the empty seat."], feel: "sad", clues: [2, 3, 4], acts: [["🚚", "a truck"], "alone", "food", "stare"], trap: { feel: "sad", clues: [1] }, tell: ["His friend moved away. What did Tom do? He sat alone.", "He did not touch his food.", "He stared at the empty seat.", "Alone, not eating, staring: Tom is sad."] },
    { alt: [{ who: "🧒", name: "Kai", parts: ["A big dog barked at the gate.", "Kai froze.", "He took a slow step back."], feel: "scared", clues: [2, 3], acts: [["🐕", "a dog", "I only barked. Woof!"], "still", "back"], trap: { feel: "scared", clues: [1] }, tell: ["The dog barked. What did Kai do? He froze.", "Then one slow step back. He wants to get away.", "Freezing and backing off: Kai is scared."] }, { who: "👧", name: "Eva", feels: ["happy", "sleepy", "mad", "scared"], parts: ["The baby finally fell asleep.", "Eva rubbed her eyes.", "She rested her head on the table."], feel: "sleepy", clues: [2, 3], acts: [["👶", "the baby", "I am asleep. Shhh!"], "rub", "droop"], trap: { feel: "sleepy", clues: [1] }, tell: ["The baby sleeps at last. What did she do? Rubbed her eyes.", "Then her head went down on the table.", "Sore eyes, heavy head: Eva is sleepy."] }, { who: "👦", name: "Ray", parts: ["Someone ate the last cookie.", "Ray frowned.", "He stomped up the stairs."], feel: "mad", clues: [2, 3], acts: [["🍪", "a cookie"], "frown", "stomp"], trap: { feel: "mad", clues: [1] }, tell: ["No cookie left. What did Ray do? He frowned.", "Then he stomped up the stairs. Thump, thump!", "Frowning and stomping: Ray is mad."] }] },
  ],
}));
