// Feelings HQ: How They Take It. Skill RL.2.3-1.
// How characters respond to events: one line tells what happened and the others show what the character did about it.
// The known slip: tapping the line that tells what happened in place of the lines that show the response
Sidekick.game(Sidekick.shell({
  shell: "feelings",
  title: "Feelings HQ: How They Take It",
  emoji: "🤖",
  premise: "Something happens. How does the character take it? Set the desk and tap the proof.",
  outro: "What a character does after something happens shows how they feel.",
  hint: "One line tells what happened. The others show what the character did about it.",
  tag: "tells_what_happened",
  rounds: [
    { who: "👧", name: "Ava", parts: ["The lights went out.", "Ava grabbed her brother's hand.", "She kept very still."], feel: "scared", clues: [2, 3], trap: { feel: "scared", clues: [1] } },
    { who: "👦", name: "Leo", parts: ["It rained on the day of the picnic.", "Leo slammed the door.", "He threw his hat on the floor."], feel: "mad", clues: [2, 3], trap: { feel: "mad", clues: [1] } },
    { who: "👧", name: "Zoe", parts: ["Zoe won the spelling bee.", "She ran to hug her mom.", "She could not stop smiling."], feel: "happy", clues: [2, 3], trap: { feel: "happy", clues: [1] } },
    { who: "👦", name: "Tom", parts: ["Tom's best friend moved away.", "Tom sat alone at lunch.", "He did not touch his food.", "He stared at the empty seat."], feel: "sad", clues: [2, 3, 4], trap: { feel: "sad", clues: [1] } },
    { alt: [{ who: "🧒", name: "Kai", parts: ["A big dog barked at the gate.", "Kai froze.", "He took a slow step back."], feel: "scared", clues: [2, 3], trap: { feel: "scared", clues: [1] } }, { who: "👧", name: "Eva", feels: ["happy", "sleepy", "mad", "scared"], parts: ["The baby finally fell asleep.", "Eva rubbed her eyes.", "She rested her head on the table."], feel: "sleepy", clues: [2, 3], trap: { feel: "sleepy", clues: [1] } }, { who: "👦", name: "Ray", parts: ["Someone ate the last cookie.", "Ray frowned.", "He stomped up the stairs."], feel: "mad", clues: [2, 3], trap: { feel: "mad", clues: [1] } }] },
  ],
}));
