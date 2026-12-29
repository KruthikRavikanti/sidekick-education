// Free Throw Lab: Who Made It Up? Skill 7.SP.C.6-2. Real chance has streaks, because nothing is ever "due".
// The known slip: thinking that a long streak cannot be luck.
Sidekick.game(Sidekick.shell({
  shell: "freethrow",
  title: "Free Throw Lab: Who Made It Up?",
  emoji: "🕵️",
  premise: "The robots had to flip a coin 24 times. One was lazy and just typed a list. Catch the faker.",
  outro: "Real luck makes streaks. A list without any is the one to doubt.",
  hint: "Fakers switch back and forth all the time. Look for the sheet with no long streak.",
  tag: "streaks_cannot_be_luck",
  rounds: [
    { kind: "fake", sheets: ["101001111110000011010101", "011010101010010010101010"], names: ["Rusty", "Flip"] },
    { kind: "fake", sheets: ["010101010101101001010100", "110111000010001100000001"], names: ["Bolt", "Clank"] },
    { kind: "fake", sheets: ["111100110010000111110101", "100010000001110100110010", "001010100101101011010010"], names: ["Swish", "Rusty", "Flip"] },
    { kind: "fake", sheets: ["001101010100000011100100", "101011001101101001010100", "110000111100010011100000"], names: ["Clank", "Bolt", "Swish"] },
    { alt: [
      { kind: "fake", sheets: ["001011010101010010010101", "101100110001000000110000", "100000111001010101100011"], names: ["Flip", "Rusty", "Clank"] },
      { kind: "fake", sheets: ["100000111001010101100011", "110111000010001100000001", "001001101001001010110101"], names: ["Bolt", "Flip", "Swish"] },
      { kind: "fake", sheets: ["101001111110000011010101", "110101011001010100101010", "001101010100000011100100"], names: ["Rusty", "Clank", "Bolt"] }
    ] }
  ],
}));
