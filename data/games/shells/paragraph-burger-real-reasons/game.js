// Paragraph Burger: Real Reasons. Skill W.3.1-2.
// Reasons that support an opinion: the top bun carries an opinion and the child taps the sentence cards that say why it is true.
// The known slip: adding a sentence that is true but does not support the opinion
Sidekick.game(Sidekick.shell({
  shell: "burger",
  title: "Paragraph Burger: Real Reasons",
  emoji: "🍽",
  premise: "The top bun is an opinion! Add only the reasons that back it up.",
  outro: "A reason says why the opinion is true.",
  hint: "Read the top bun. Does the card say WHY it is true?",
  tag: "reason_that_does_not_support",
  rounds: [
    { top: "Dogs are the best pets.", cards: ["Dogs play fetch with you.", "Fish live in water.", "Dogs keep you company.", "My street has a park.", "Dogs can learn tricks."], fits: [1, 3, 5], trap: [1, 2, 3, 5] },
    { top: "Recess should be longer.", cards: ["Kids need time to move.", "The bell rings at nine.", "Play helps us think better after.", "Lunch is at noon.", "We could finish our games.", "Our school is made of brick."], fits: [1, 3, 5], trap: [1, 3, 4, 5] },
    { top: "Summer is the best season.", cards: ["You can swim outside.", "Snow is cold.", "The days are long and sunny.", "Leaves fall in autumn.", "There is no school.", "Ice cream tastes best when it is hot."], fits: [1, 3, 5, 6], trap: [1, 2, 3, 5, 6] },
    { top: "Everyone should read every day.", cards: ["Reading teaches you new words.", "Books are made of paper.", "Stories take you to new places.", "The library closes at five.", "Reading makes you a better writer.", "Some books are heavy."], fits: [1, 3, 5], trap: [1, 2, 3, 5] },
    { alt: [{ top: "We should plant more trees.", cards: ["Trees give us shade.", "Trees clean the air.", "Cars have four wheels.", "Birds can nest in them.", "My shoes are green."], fits: [1, 2, 4], trap: [1, 2, 3, 4] }, { top: "Kids should help cook dinner.", cards: ["Cooking teaches you to measure.", "You learn to make your own food.", "Pans are made of metal.", "It is fun to cook as a family.", "Dinner is in the evening."], fits: [1, 2, 4], trap: [1, 2, 4, 5] }, { top: "A bike is the best way to get to school.", cards: ["Riding is good exercise.", "Bikes do not make smoke.", "School starts in the fall.", "You never get stuck in traffic.", "Helmets come in many colors."], fits: [1, 2, 4], trap: [1, 2, 4, 5] }] },
  ],
}));
