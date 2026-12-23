// Feelings HQ: Find the Clues. Skill RL.1.4-1.
// Words and phrases that suggest feelings: a few lines tell what happened to a character.
// The known slip: tapping any line with describing words, not only the lines that show a feeling
Sidekick.game(Sidekick.shell({
  shell: "feelings",
  title: "Feelings HQ: Find the Clues",
  emoji: "💭",
  premise: "You work the feelings desk! Read what happened and set the right feeling.",
  outro: "Faces, bodies and voices show feelings.",
  hint: "What does the character DO? A shaking lip or a big grin is a clue.",
  tag: "picks_any_describing_words",
  rounds: [
    { who: "👧", name: "Mia", parts: ["Mia dropped her big pink cake.", "Her lip shook.", "A tear ran down her cheek."], feel: "sad", clues: [2, 3], trap: { feel: "sad", clues: [1, 2, 3] } },
    { who: "👦", name: "Ben", parts: ["Ben saw the tall dark shed.", "His knees shook.", "He held Dad's hand tight."], feel: "scared", clues: [2, 3], trap: { feel: "scared", clues: [1, 2, 3] } },
    { who: "👧", name: "Lin", parts: ["Lin got a small red box.", "She clapped her hands.", "She jumped up and down.", "The box had a bow on top."], feel: "happy", clues: [2, 3], trap: { feel: "happy", clues: [1, 2, 3] } },
    { who: "👦", name: "Sam", parts: ["Sam built a tall block tower.", "His sister knocked it down.", "Sam stomped his foot.", "He crossed his arms."], feel: "mad", clues: [3, 4], trap: { feel: "mad", clues: [1, 3, 4] } },
    { alt: [{ who: "🧒", name: "Pat", feels: ["happy", "sleepy", "mad", "scared"], parts: ["Pat read under a soft blue lamp.", "His eyes kept closing.", "He gave a big yawn."], feel: "sleepy", clues: [2, 3], trap: { feel: "sleepy", clues: [1, 2, 3] } }, { who: "👧", name: "Ana", feels: ["sad", "surprised", "sleepy", "mad"], parts: ["Ana opened the old green door.", "A frog jumped out!", "Her mouth fell open.", "She gasped."], feel: "surprised", clues: [3, 4], trap: { feel: "surprised", clues: [1, 3, 4] } }, { who: "👦", name: "Max", parts: ["Max held up his shiny gold medal.", "He stood tall.", "He grinned from ear to ear."], feel: "happy", clues: [2, 3], trap: { feel: "happy", clues: [1, 2, 3] } }] },
  ],
}));
