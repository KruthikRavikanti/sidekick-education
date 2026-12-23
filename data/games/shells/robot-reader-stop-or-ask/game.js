// Robot Reader: Stop or Ask?. Skill L.1.2-2.
// End punctuation: the child taps the little card after a word to put a period or a question mark there, and the reader reads the sentence as written.
// The known slip: putting a period on a question
Sidekick.game(Sidekick.shell({
  shell: "reader",
  title: "Robot Reader: Stop or Ask?",
  emoji: "🦜",
  premise: "The reader needs marks to know when to stop! Put the right mark at the end.",
  outro: "Telling sentences end with a period. Asking sentences end with a question mark.",
  hint: "Is it telling or asking? Asking words are who, what, where, can, is.",
  tag: "period_on_a_question",
  rounds: [
    { want: "Where is my hat?", start: "Where is my hat", trap: "Where is my hat." },
    { want: "I see a red bug.", start: "I see a red bug", trap: "I see a red bug?" },
    { want: "Is it hot? It is hot.", start: "Is it hot It is hot", trap: "Is it hot. It is hot." },
    { want: "Can you hop? I can hop.", start: "Can you hop I can hop", trap: "Can you hop. I can hop." },
    { alt: [{ want: "Who is it? It is Sam.", start: "Who is it It is Sam", trap: "Who is it. It is Sam." }, { want: "The sun is up. Is it day?", start: "The sun is up Is it day", trap: "The sun is up. Is it day." }, { want: "What is in the box? A hat is.", start: "What is in the box A hat is", trap: "What is in the box. A hat is." }] },
  ],
}));
