// Madame Crumb: Leave Some for the Guests. Skill 7.SP.A.1-1. A sample can speak for the whole group.
// The slip: thinking you only know something about a group when you have asked or tested every single one.
Sidekick.game(Sidekick.shell({
  shell: "madamecrumb",
  title: "Madame Crumb: Leave Some for the Guests",
  emoji: "🔮",
  premise: "Madame Crumb knows what is in a whole tray of cookies. Her secret: she cracks only a few.",
  outro: "A few from every part can speak for all of them. You do not have to test every one.",
  hint: "Take a few from every row. Leave enough whole ones for the guests.",
  tag: "everyone_must_be_asked",
  rounds: [
    { kind: "tray", thing: "cookie", rows: ["5 pm", "6 pm", "7 pm", "8 pm", "9 pm"], cols: 10, odd: [3, 3, 3, 3, 3], guests: 38, ask: "Some of these 50 cookies are empty. How many? 38 guests want a whole one." },
    { kind: "tell", of: 400, asked: 40, hit: 28, real: 287, who: "guests", yes: "like soup", ask: "40 of 400 guests were picked at random. 28 like soup. About how many of all?" },
    { kind: "tray", thing: "cookie", rows: ["5 pm", "6 pm", "7 pm", "8 pm", "9 pm"], cols: 10, odd: [8, 1, 1, 0, 0], guests: 36, ask: "The baker was sleepy at some point. How many of the 50 are empty? 36 guests wait.", hint: "The rows are not alike. Does every row have a say?" },
    { kind: "tell", of: 700, asked: 50, hit: 20, real: 268, who: "neighbors", yes: "hear the band", ask: "50 of 700 neighbors, picked at random. 20 hear the band. How many of all?" },
    { alt: [
      { kind: "tray", thing: "cookie", rows: ["6 pm", "7 pm", "8 pm", "9 pm", "10 pm"], cols: 10, odd: [6, 5, 4, 3, 2], guests: 37, ask: "The baker got better every hour. How many of the 50 are empty? 37 guests wait." },
      { kind: "tray", thing: "popper", rows: ["Box 1", "Box 2", "Box 3", "Box 4", "Box 5"], cols: 8, odd: [1, 2, 2, 2, 3], guests: 26, ask: "New Year! How many of the 40 poppers are duds? 26 guests count down." },
      { kind: "tray", thing: "egg", rows: ["Hen A", "Hen B", "Hen C", "Hen D"], cols: 10, odd: [2, 3, 3, 4], guests: 25, ask: "How many of the 40 eggs have two yolks? 25 guests want a whole one." }] }
  ],
  spares: [
    { kind: "tray", thing: "popper", rows: ["Box 1", "Box 2", "Box 3", "Box 4"], cols: 10, odd: [1, 2, 2, 3], guests: 28, ask: "Party tonight! How many of the 40 poppers are duds? 28 guests need one." },
    { kind: "tray", thing: "egg", rows: ["Hen A", "Hen B", "Hen C", "Hen D", "Hen E"], cols: 9, odd: [1, 2, 2, 2, 2], guests: 32, ask: "How many of the 45 eggs have two yolks? 32 guests ordered a whole egg." },
    { kind: "tell", of: 900, asked: 60, hit: 48, real: 706, who: "students", yes: "want longer lunch", ask: "60 of 900 students, picked at random. 48 want longer lunch. How many of all?" },
    { kind: "tray", thing: "cookie", rows: ["7 pm", "8 pm", "9 pm", "10 pm"], cols: 9, odd: [2, 2, 3, 2], guests: 22, ask: "Fresh cookies! How many of the 36 are empty? 22 guests want a whole one." },
    { kind: "tray", thing: "popper", rows: ["Box 1", "Box 2", "Box 3", "Box 4", "Box 5"], cols: 10, odd: [2, 3, 2, 3, 2], guests: 35, ask: "The band wants poppers. How many of the 50 are duds? 35 guests need one." },
    { kind: "tray", thing: "egg", rows: ["Hen A", "Hen B", "Hen C", "Hen D", "Hen E"], cols: 8, odd: [4, 3, 3, 3, 3], guests: 27, ask: "Big breakfast. How many of the 40 eggs have two yolks? 27 guests are hungry." }
  ],
}));
