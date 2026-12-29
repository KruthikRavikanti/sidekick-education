// Feelings HQ: Find the Clues. Skill RL.1.4-1.
// Words and phrases that suggest feelings: a few lines tell what happened to a character.
// The known slip: tapping any line with describing words, not only the lines that show a feeling
Sidekick.game(Sidekick.shell({
  shell: "feelings",
  title: "Feelings HQ: Find the Clues",
  emoji: "💭",
  premise: "Read what happened. Make the face, then paint the clues that show the feeling!",
  outro: "Faces, bodies and voices show feelings.",
  hint: "What does the character DO? A shaking lip or a big grin is a clue.",
  tag: "picks_any_describing_words",
  rounds: [
    { who: "👧", name: "Mia", parts: ["Mia dropped her big pink cake.", "Her lip shook.", "A tear ran down her cheek."], feel: "sad", clues: [2, 3], acts: [["🎂", "a cake"], "lip", "tear"], trap: { feel: "sad", clues: [1, 2, 3] }, tell: ["A shaking lip! That shows how Mia feels inside.", "And a tear. Faces show feelings.", "The cake is only what fell. Lip and tear say sad."] },
    { who: "👦", name: "Ben", parts: ["Ben saw the tall dark shed.", "His knees shook.", "He held Dad's hand tight."], feel: "scared", clues: [2, 3], acts: [["🏚", "a shed"], "shake", "hold"], trap: { feel: "scared", clues: [1, 2, 3] }, tell: ["His knees shook. Knees do that when we are scared.", "He held on tight. He wants to feel safe.", "The shed is only what he saw. Ben feels scared."] },
    { who: "👧", name: "Lin", parts: ["Lin got a small red box.", "She clapped her hands.", "She jumped up and down.", "The box had a bow on top."], feel: "happy", clues: [2, 3], acts: [["🎁", "a box"], "clap", "jump", ["🎀", "a bow"]], trap: { feel: "happy", clues: [1, 2, 3] }, tell: ["Clapping hands! Hands can show a feeling.", "She jumped up and down. That is joy!", "The box and the bow feel nothing. Lin feels happy!"] },
    { who: "👦", name: "Sam", parts: ["Sam built a tall block tower.", "His sister knocked it down.", "Sam stomped his foot.", "He crossed his arms."], feel: "mad", clues: [3, 4], acts: [["🧱", "a tower"], ["👧", "his sister", "I only knocked. Whoops!"], "stomp", "arms"], trap: { feel: "mad", clues: [1, 3, 4] }, tell: ["He stomped his foot. That is one grumpy foot.", "Arms crossed, like a closed door.", "The tower is only what fell. Sam feels mad."] },
    { alt: [{ who: "🧒", name: "Pat", feels: ["happy", "sleepy", "mad", "scared"], parts: ["Pat read under a soft blue lamp.", "His eyes kept closing.", "He gave a big yawn."], feel: "sleepy", clues: [2, 3], acts: [["💡", "a lamp"], "doze", "yawn"], trap: { feel: "sleepy", clues: [1, 2, 3] }, tell: ["Eyes that keep closing. What do they want? Bed!", "A big yawn too. Now I have to yawn.", "The lamp feels nothing. Pat feels sleepy."] }, { who: "👧", name: "Ana", feels: ["sad", "surprised", "sleepy", "mad"], parts: ["Ana opened the old green door.", "A frog jumped out!", "Her mouth fell open.", "She gasped."], feel: "surprised", clues: [3, 4], acts: [["🚪", "a door"], ["🐸", "a frog", "I am just a frog. Ribbit!"], "gasp", "wiggle"], trap: { feel: "surprised", clues: [1, 3, 4] }, tell: ["Her mouth fell open. Try it! What face is that?", "She gasped. That is a quick breath in.", "The frog is what happened. Ana feels surprised."] }, { who: "👦", name: "Max", parts: ["Max held up his shiny gold medal.", "He stood tall.", "He grinned from ear to ear."], feel: "happy", clues: [2, 3], acts: [["🏅", "a medal"], "tall", "grin"], trap: { feel: "happy", clues: [1, 2, 3] }, tell: ["He stood tall. Look at me!", "A grin from ear to ear.", "The medal is only shiny. Max feels happy."] }] },
  ],
}));
