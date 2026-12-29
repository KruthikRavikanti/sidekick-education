// Agent ID Lab: Say the Name. Skill 2.NBT.A.3-2. The word hundred makes the 6 grow into 600.
// The known slip: "six one five" for 615.
Sidekick.game(Sidekick.shell({
  shell: "agentcards",
  title: "Agent ID Lab: Say the Name",
  emoji: "🎙️",
  premise: "The door only opens for a voice. Put the right words on the tape!",
  outro: "Say the hundreds first. Then say the rest.",
  hint: "Say how many hundreds. Then put the word hundred after it.",
  tag: "leaves_out_place_words",
  glass: "#ffd9ec",
  crew: 1,
  rounds: [
    { kind: "tape", talk: 615, chips: ["fifteen", "six", "hundred", "one", "five"], want: ["six", "hundred", "fifteen"], trap: ["six", "one", "five"] },
    { kind: "tape", talk: 240, chips: ["forty", "two", "four", "hundred"], want: ["two", "hundred", "forty"], trap: ["two", "forty"] },
    { kind: "tape", talk: 807, chips: ["seven", "seventy", "eight", "hundred", "eighty"], want: ["eight", "hundred", "seven"], trap: ["eighty", "seven"] },
    { kind: "tape", talk: 352, chips: ["two", "three", "fifty", "five", "hundred", "thirty"], want: ["three", "hundred", "fifty", "two"], trap: ["three", "five", "two"] },
    { alt: [
      { kind: "tape", talk: 913, chips: ["thirteen", "nine", "thirty", "hundred", "ninety", "three"], want: ["nine", "hundred", "thirteen"], trap: ["ninety", "thirteen"] },
      { kind: "tape", talk: 470, chips: ["seventy", "four", "seven", "hundred", "forty", "seventeen"], want: ["four", "hundred", "seventy"], trap: ["four", "seventy"] },
      { kind: "tape", talk: 568, chips: ["eight", "sixty", "five", "hundred", "six", "fifty"], want: ["five", "hundred", "sixty", "eight"], trap: ["five", "six", "eight"] },
    ] },
  ],
}));
