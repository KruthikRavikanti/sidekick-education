// Robot Reader: Big Letters. Skill L.K.2-1.
// Capital letters for the first word of a sentence and the word I: a sentence sits on word cards, the child taps the words that need a big first letter, and a reader then reads the sentence as written.
// The known slip: writing a small i for the word I
Sidekick.game(Sidekick.shell({
  shell: "reader",
  title: "Robot Reader: Big Letters",
  emoji: "🤖",
  premise: "The reader reads just what you write! Give the right words a big first letter.",
  outro: "The first word and the word I get a big letter.",
  hint: "Look at the very first word. Then look for the word I.",
  tag: "small_letter_i",
  rounds: [
    { want: "The cat sat.", start: "the cat sat.", marks: [], trap: "the Cat sat." },
    { want: "My dog and I ran.", start: "my dog and i ran.", marks: [], trap: "My dog and i ran." },
    { want: "Can I see it?", start: "can i see it?", marks: [], trap: "Can i see it?" },
    { want: "The pig is big. I like it.", start: "the pig is big. i like it.", marks: [], trap: "The pig is big. i like it." },
    { alt: [{ want: "We ran. I fell.", start: "we ran. i fell.", marks: [], trap: "We ran. i fell." }, { want: "Mom and I had fun.", start: "mom and i had fun.", marks: [], trap: "Mom and i had fun." }, { want: "It is hot. I am sad.", start: "it is hot. i am sad.", marks: [], trap: "It is hot. i am sad." }, { want: "Yes, I can hop.", start: "yes, i can hop.", marks: [], trap: "Yes, i can hop." }] },
  ],
}));
