// Robot Reader: Little Pauses. Skill L.1.2-3.
// Commas in a list: the child taps the little card after a word to put a comma there, and the reader pauses at each comma when it reads the sentence back.
// The known slip: leaving a comma out of the list
Sidekick.game(Sidekick.shell({
  shell: "reader",
  title: "Robot Reader: Little Pauses",
  emoji: "🦉",
  premise: "Lists need little pauses! Put a comma after each thing in the list.",
  outro: "Commas go between the things in a list.",
  hint: "Say the list out loud. Where do you take a tiny breath?",
  tag: "leaves_out_commas",
  rounds: [
    { want: "I see a cat, a dog, and a pig.", start: "I see a cat a dog and a pig.", marks: [","], trap: "I see a cat a dog, and a pig." },
    { want: "We ate ham, jam, and nuts.", start: "We ate ham jam and nuts.", marks: [","], trap: "We ate ham jam, and nuts." },
    { want: "Get a hat, a bat, and a mat.", start: "Get a hat a bat and a mat.", marks: [","], trap: "Get a hat a bat, and a mat." },
    { want: "Pat has red, tan, and pink socks.", start: "Pat has red tan and pink socks.", marks: [","], trap: "Pat has red, tan and pink socks." },
    { alt: [{ want: "I like to run, hop, and dig.", start: "I like to run hop and dig.", marks: [","], trap: "I like to run hop, and dig." }, { want: "Mix eggs, milk, and jam.", start: "Mix eggs milk and jam.", marks: [","], trap: "Mix eggs milk, and jam." }, { want: "Sam, Kim, and Bo can sing.", start: "Sam Kim and Bo can sing.", marks: [","], trap: "Sam Kim, and Bo can sing." }] },
  ],
}));
