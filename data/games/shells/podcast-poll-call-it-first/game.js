// Podcast Poll: Call It First. Skill 6.SP.A.1-2. A statistical question expects answers that vary.
// The known slip: expecting every answer to be the same, usually your own.
Sidekick.game(Sidekick.shell({
  shell: "podpoll",
  title: "Podcast Poll: Call It First",
  emoji: "☎️",
  premise: "Ten callers are on the line. Guess where their answers will land before you open the lines.",
  outro: "Ask many people a statistical question and expect many different answers.",
  hint: "Think of ten people you know. Would they all say the same?",
  tag: "expects_same_answer",
  rounds: [
    { kind: "expect", u: "pets", cols: [0, 1, 2, 3, 4, 5, 6], real: [2, 3, 2, 1, 1, 0, 1], trap: [0, 10, 0, 0, 0, 0, 0], ask: "How many pets do you have? Guess what all ten will say." },
    { kind: "expect", u: "days", cols: [4, 5, 6, 7, 8, 9, 10], real: [0, 0, 0, 10, 0, 0, 0], trap: [0, 1, 2, 4, 2, 1, 0], ask: "How many days are in a week? Guess what all ten will say.", hint: "Is there more than one answer to this?" },
    { kind: "expect", u: "hours", cols: [5, 6, 7, 8, 9, 10, 11], real: [1, 1, 3, 3, 1, 1, 0], trap: [0, 0, 0, 10, 0, 0, 0], ask: "How many hours did you sleep last night? Guess what they say." },
    { kind: "expect", u: "letters", cols: [3, 4, 5, 6, 7, 8, 9], real: [1, 2, 3, 2, 1, 0, 1], trap: [0, 0, 10, 0, 0, 0, 0], ask: "How many letters are in your first name? Guess what they say." },
    { alt: [
      { kind: "expect", u: "cups", cols: [0, 1, 2, 3, 4, 5, 6], real: [0, 1, 2, 2, 3, 1, 1], trap: [0, 0, 0, 0, 10, 0, 0], ask: "How many cups of water did you drink today? Guess." },
      { kind: "expect", u: "sides", cols: [1, 2, 3, 4, 5, 6, 7], real: [0, 0, 10, 0, 0, 0, 0], trap: [1, 2, 4, 2, 1, 0, 0], ask: "How many sides does a triangle have? Guess what they say." },
      { kind: "expect", u: "minutes", cols: [2, 4, 6, 8, 10, 12, 14], real: [1, 2, 1, 2, 2, 1, 1], trap: [0, 0, 0, 0, 10, 0, 0], ask: "How many minutes is your trip to school? Guess." }] }
  ],
}));
